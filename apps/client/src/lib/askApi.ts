const apiBaseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

export class AskRateLimitError extends Error {}

export async function* streamAsk(question: string, context: string[]): AsyncGenerator<string> {
  const res = await fetch(`${apiBaseUrl}/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, context }),
  });

  if (res.status === 429) {
    throw new AskRateLimitError('The book needs rest — please ask again tomorrow.');
  }
  if (!res.ok || !res.body) {
    throw new Error('The book could not answer right now.');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    yield decoder.decode(value, { stream: true });
  }
}
