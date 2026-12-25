import { describe, expect, it, vi } from 'vitest';

// A tiny deterministic stand-in for the real embedding model: each text is
// embedded as a normalized bag-of-keywords vector over a fixed vocabulary, so
// cosine similarity behaves predictably without downloading anything.
const VOCAB = ['llm', 'rag', 'nestjs', 'drone', 'education'];

function fakeEmbed(text: string): Float32Array {
  const lower = text.toLowerCase();
  const vec = new Float32Array(VOCAB.length).fill(0.01);
  VOCAB.forEach((word, i) => {
    if (lower.includes(word)) vec[i] += 1;
  });
  let norm = 0;
  for (const v of vec) norm += v * v;
  norm = Math.sqrt(norm);
  for (let i = 0; i < vec.length; i++) vec[i] /= norm;
  return vec;
}

vi.mock('@xenova/transformers', () => ({
  env: {},
  pipeline: vi.fn(async () => async (text: string) => ({ data: fakeEmbed(text) })),
}));

const { buildChunkIndex, findTopChunks } = await import('./embeddings.js');

describe('findTopChunks', () => {
  it('ranks the chunk whose content matches the question highest', async () => {
    const chunks = [
      { id: 'ai', text: 'Built RAG pipelines with LLM providers.' },
      { id: 'backend', text: 'Built REST APIs with NestJS.' },
      { id: 'drone', text: 'Built a drone marketplace backend.' },
      { id: 'edu', text: 'Studied for a degree in education.' },
    ];

    const index = await buildChunkIndex(chunks);
    const top = await findTopChunks('What has he built with LLMs and RAG?', index, 2);

    expect(top[0]!.id).toBe('ai');
  });

  it('returns at most k chunks, ordered by descending relevance', async () => {
    const chunks = [
      { id: 'nestjs-a', text: 'A NestJS service for drones.' },
      { id: 'nestjs-b', text: 'Another NestJS service.' },
      { id: 'unrelated', text: 'Studied education at university.' },
    ];

    const index = await buildChunkIndex(chunks);
    const top = await findTopChunks('Tell me about NestJS work.', index, 2);

    expect(top).toHaveLength(2);
    expect(top.map((c) => c.id)).not.toContain('unrelated');
  });
});
