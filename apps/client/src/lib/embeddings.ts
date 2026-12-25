import type { ContentChunk } from './contentChunks';

type Extractor = (text: string, options: { pooling: 'mean'; normalize: boolean }) => Promise<{ data: Float32Array }>;

let extractorPromise: Promise<Extractor> | null = null;

function getExtractor(): Promise<Extractor> {
  if (!extractorPromise) {
    // Dynamically imported: this pulls in onnxruntime-web (~1MB), so it must never
    // be part of the initial bundle — only fetched once someone opens this page.
    extractorPromise = import('@xenova/transformers').then(({ env, pipeline }) => {
      env.allowLocalModels = false;
      return pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2') as unknown as Extractor;
    });
  }
  return extractorPromise;
}

/** Preloads the embedding model so the first question doesn't pay the download cost. */
export function preloadEmbeddingModel() {
  void getExtractor();
}

async function embed(text: string): Promise<Float32Array> {
  const extractor = await getExtractor();
  const output = await extractor(text, { pooling: 'mean', normalize: true });
  return output.data;
}

function cosineSimilarity(a: Float32Array, b: Float32Array): number {
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return dot; // both vectors are already normalized, so dot product == cosine similarity
}

export interface ChunkIndex {
  chunks: ContentChunk[];
  embeddings: Float32Array[];
}

export async function buildChunkIndex(chunks: ContentChunk[]): Promise<ChunkIndex> {
  const embeddings = await Promise.all(chunks.map((c) => embed(c.text)));
  return { chunks, embeddings };
}

export async function findTopChunks(question: string, index: ChunkIndex, k = 3): Promise<ContentChunk[]> {
  const questionEmbedding = await embed(question);
  const scored = index.chunks.map((chunk, i) => ({
    chunk,
    score: cosineSimilarity(questionEmbedding, index.embeddings[i]),
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, k).map((s) => s.chunk);
}
