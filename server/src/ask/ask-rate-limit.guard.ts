import { CanActivate, ExecutionContext, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Redis } from 'ioredis';
import { REDIS_CLIENT } from '../redis/redis.module.js';

@Injectable()
export class AskRateLimitGuard implements CanActivate {
  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const ip = (request.ip ?? request.socket?.remoteAddress ?? 'unknown') as string;
    const day = new Date().toISOString().slice(0, 10);
    const key = `ask:rl:${ip}:${day}`;

    const count = await this.redis.incr(key);
    if (count === 1) {
      await this.redis.expire(key, 86_400);
    }

    const limit = this.config.get<number>('ask.dailyLimitPerIp')!;
    if (count > limit) {
      throw new HttpException(
        { message: 'The book needs rest — please ask again tomorrow.' },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }
}
