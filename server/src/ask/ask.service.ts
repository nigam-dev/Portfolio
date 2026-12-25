import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import OpenAI from 'openai';
import type { Redis } from 'ioredis';
import { REDIS_CLIENT } from '../redis/redis.module.js';

const SYSTEM_PROMPT = `You are the living voice of an old book: the portfolio of Nigmanand Das, an AI/LLM & Backend Engineer.
Answer the reader's question about him using ONLY the excerpts from the book given as context below.
Speak warmly and concisely, in third person about Nigmanand, as a narrator describing the book's subject.
If the context does not contain the answer, say the book does not cover that, and suggest what it does cover.
Keep answers under 120 words.`;

@Injectable()
export class AskService {
  private readonly logger = new Logger(AskService.name);
  private readonly client: OpenAI;

  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private readonly config: ConfigService,
  ) {
    this.client = new OpenAI({
      apiKey: this.config.get<string>('deepseek.apiKey') || 'missing-key',
      baseURL: this.config.get<string>('deepseek.baseUrl'),
    });
  }

  private cacheKey(question: string, context: string[]): string {
    const normalized = question.trim().toLowerCase();
    const contextHash = createHash('sha256').update(context.join('\n---\n')).digest('hex').slice(0, 16);
    const questionHash = createHash('sha256').update(normalized).digest('hex').slice(0, 16);
    return `ask:cache:${contextHash}:${questionHash}`;
  }

  async *streamAnswer(question: string, context: string[]): AsyncGenerator<string> {
    if (!this.config.get<string>('deepseek.apiKey')) {
      yield "The book's ink has run dry — no DeepSeek API key is configured yet, so it cannot answer right now.";
      return;
    }

    const key = this.cacheKey(question, context);
    const cached = await this.redis.get(key);
    if (cached) {
      yield cached;
      return;
    }

    const contextBlock = context.map((c, i) => `[${i + 1}] ${c}`).join('\n\n');

    let full = '';
    try {
      const stream = await this.client.chat.completions.create({
        model: this.config.get<string>('deepseek.model')!,
        stream: true,
        max_tokens: 300,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `Context from the book:\n${contextBlock}\n\nQuestion: ${question}` },
        ],
      });

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content ?? '';
        if (delta) {
          full += delta;
          yield delta;
        }
      }

      if (full.trim()) {
        const ttl = this.config.get<number>('ask.cacheTtlSeconds')!;
        await this.redis.set(key, full, 'EX', ttl);
      }
    } catch (err) {
      this.logger.error('DeepSeek request failed', err as Error);
      if (!full) {
        yield 'The book stumbled trying to answer that — please try again in a moment.';
      }
    }
  }
}
