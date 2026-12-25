import { Inject, Injectable } from '@nestjs/common';
import type { Redis } from 'ioredis';
import { REDIS_CLIENT } from '../redis/redis.module.js';
import { CHAPTER_KEYS, ChapterKey } from './chapters.js';

const DAILY_KEY_TTL_SECONDS = 90 * 86_400;

function dateKey(daysAgo: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

@Injectable()
export class AnalyticsService {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async trackView(chapter: ChapterKey): Promise<void> {
    const today = dateKey(0);
    const pipeline = this.redis.pipeline();
    pipeline.hincrby('analytics:totals', chapter, 1);
    pipeline.hincrby(`analytics:daily:${today}`, chapter, 1);
    pipeline.expire(`analytics:daily:${today}`, DAILY_KEY_TTL_SECONDS);
    await pipeline.exec();
  }

  async getSummary(days = 14) {
    const totalsRaw = await this.redis.hgetall('analytics:totals');
    const totals = Object.fromEntries(CHAPTER_KEYS.map((key) => [key, Number(totalsRaw[key] ?? 0)]));

    const dayKeys = Array.from({ length: days }, (_, i) => dateKey(days - 1 - i));
    const pipeline = this.redis.pipeline();
    dayKeys.forEach((date) => pipeline.hgetall(`analytics:daily:${date}`));
    const results = await pipeline.exec();

    const daily = dayKeys.map((date, i) => {
      const raw = (results?.[i]?.[1] as Record<string, string> | undefined) ?? {};
      const views = Object.fromEntries(CHAPTER_KEYS.map((key) => [key, Number(raw[key] ?? 0)]));
      return { date, views };
    });

    return { totals, daily };
  }
}
