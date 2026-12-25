import { describe, expect, it, vi } from 'vitest';
import { AskService } from './ask.service.js';

function createConfigMock(values: Record<string, unknown>) {
  return { get: vi.fn((key: string) => values[key]) } as any;
}

async function collect(gen: AsyncGenerator<string>): Promise<string> {
  let out = '';
  for await (const chunk of gen) out += chunk;
  return out;
}

describe('AskService', () => {
  it('yields a graceful fallback when no DeepSeek API key is configured', async () => {
    const redis = { get: vi.fn(), set: vi.fn() } as any;
    const config = createConfigMock({ 'deepseek.apiKey': '', 'deepseek.baseUrl': 'https://api.deepseek.com' });
    const service = new AskService(redis, config);

    const answer = await collect(service.streamAnswer('What does he do?', ['context']));

    expect(answer).toContain('no DeepSeek API key is configured');
    expect(redis.get).not.toHaveBeenCalled();
  });

  it('returns a cached answer without hitting the model again', async () => {
    const redis = { get: vi.fn().mockResolvedValue('A cached answer about Nigmanand.'), set: vi.fn() } as any;
    const config = createConfigMock({
      'deepseek.apiKey': 'test-key',
      'deepseek.baseUrl': 'https://api.deepseek.com',
      'deepseek.model': 'deepseek-chat',
    });
    const service = new AskService(redis, config);

    const answer = await collect(service.streamAnswer('What does he do?', ['context']));

    expect(answer).toBe('A cached answer about Nigmanand.');
    expect(redis.get).toHaveBeenCalledOnce();
    expect(redis.set).not.toHaveBeenCalled();
  });
});
