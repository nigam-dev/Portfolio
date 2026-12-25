import { describe, expect, it, vi } from 'vitest';
import { AnalyticsService } from './analytics.service.js';

function createRedisMock() {
  const pipelineOps: unknown[][] = [];
  const pipeline = {
    hincrby: vi.fn((...args: unknown[]) => {
      pipelineOps.push(['hincrby', ...args]);
      return pipeline;
    }),
    hgetall: vi.fn((...args: unknown[]) => {
      pipelineOps.push(['hgetall', ...args]);
      return pipeline;
    }),
    expire: vi.fn((...args: unknown[]) => {
      pipelineOps.push(['expire', ...args]);
      return pipeline;
    }),
    exec: vi.fn(async () => pipelineOps.map(() => [null, {}])),
  };

  return {
    hgetall: vi.fn(async () => ({})),
    pipeline: vi.fn(() => pipeline),
  };
}

describe('AnalyticsService', () => {
  it('increments both the lifetime total and today\'s daily counter for the chapter', async () => {
    const redis = createRedisMock();
    const service = new AnalyticsService(redis as any);

    await service.trackView('ask');

    const pipelineInstance = redis.pipeline.mock.results[0]!.value;
    expect(pipelineInstance.hincrby).toHaveBeenCalledWith('analytics:totals', 'ask', 1);
    expect(pipelineInstance.hincrby.mock.calls[1][0]).toMatch(/^analytics:daily:\d{4}-\d{2}-\d{2}$/);
    expect(pipelineInstance.hincrby.mock.calls[1][1]).toBe('ask');
    expect(pipelineInstance.expire).toHaveBeenCalled();
  });

  it('fills in zero for chapters with no recorded views', async () => {
    const redis = createRedisMock();
    redis.hgetall.mockResolvedValueOnce({ skills: '7' });
    const service = new AnalyticsService(redis as any);

    const summary = await service.getSummary(1);

    expect(summary.totals.skills).toBe(7);
    expect(summary.totals.ask).toBe(0);
    expect(summary.daily).toHaveLength(1);
    expect(summary.daily[0]!.views).toEqual(
      expect.objectContaining({ cover: 0, title: 0, ask: 0 }),
    );
  });
});
