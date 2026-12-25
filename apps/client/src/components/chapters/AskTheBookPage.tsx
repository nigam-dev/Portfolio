import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { BookData } from '../../hooks/useBookData';
import { buildContentChunks } from '../../lib/contentChunks';
import { buildChunkIndex, findTopChunks, preloadEmbeddingModel } from '../../lib/embeddings';
import type { ChunkIndex } from '../../lib/embeddings';
import { AskRateLimitError, streamAsk } from '../../lib/askApi';
import { Bookworm } from '../mascot/Bookworm';
import type { BookwormState } from '../mascot/Bookworm';
import { useActivePage } from '../../context/ActivePageContext';

interface Exchange {
  question: string;
  answer: string;
}

export function AskTheBookPage({ bookData, pageIndex }: { bookData: BookData; pageIndex: number }) {
  const activePage = useActivePage();
  // react-pageflip only reports the left page of a two-page spread, so the
  // right-hand page of a spread must also treat itself as active.
  const isActive = activePage === pageIndex || activePage === pageIndex - 1;
  const [index, setIndex] = useState<ChunkIndex | null>(null);
  const [indexStatus, setIndexStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [question, setQuestion] = useState('');
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [mascotState, setMascotState] = useState<BookwormState>('idle');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasStartedLoading = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // react-pageflip attaches its own pointerdown listener in the capture phase to
  // detect drag gestures, which swallows the click before the browser gets to
  // natively focus our <input> (StPageFlip only forwards clicks to <a>/<button>
  // tags). Focusing it ourselves, from a window-level capture listener that runs
  // before StPageFlip's, works around that.
  useEffect(() => {
    const handler = (e: PointerEvent) => {
      if (e.target === inputRef.current) {
        inputRef.current?.focus();
      }
    };
    window.addEventListener('pointerdown', handler, true);
    return () => window.removeEventListener('pointerdown', handler, true);
  }, []);

  useEffect(() => {
    if (!isActive || hasStartedLoading.current) return;
    hasStartedLoading.current = true;
    setIndexStatus('loading');
    preloadEmbeddingModel();
    buildChunkIndex(buildContentChunks(bookData))
      .then((built) => {
        setIndex(built);
        setIndexStatus('ready');
      })
      .catch(() => setIndexStatus('error'));
  }, [isActive, bookData]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (!q || !index || busy) return;

    setBusy(true);
    setError(null);
    setMascotState('thinking');
    setQuestion('');

    try {
      const topChunks = await findTopChunks(q, index, 3);
      const context = topChunks.map((c) => c.text);

      let answer = '';
      setExchanges((prev) => [...prev, { question: q, answer: '' }]);
      setMascotState('answering');

      for await (const piece of streamAsk(q, context)) {
        answer += piece;
        setExchanges((prev) => {
          const next = [...prev];
          next[next.length - 1] = { question: q, answer };
          return next;
        });
      }
    } catch (err) {
      if (err instanceof AskRateLimitError) {
        setError(err.message);
      } else {
        setError('Something went wrong asking the book. Please try again.');
      }
    } finally {
      setBusy(false);
      setMascotState('idle');
    }
  }

  return (
    <div className="flex h-full w-full flex-col">
      <h2 className="mb-3 text-center text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
        Ask the Book
      </h2>

      {indexStatus === 'loading' && (
        <p className="mb-3 text-center text-xs italic" style={{ color: 'var(--color-ink-faded)' }}>
          The book is waking up its memory…
        </p>
      )}
      {indexStatus === 'error' && (
        <p className="mb-3 text-center text-xs" style={{ color: 'var(--color-ink-faded)' }}>
          The book could not wake its memory. Try reopening this page.
        </p>
      )}

      <div className="flex-1 overflow-y-auto pr-1 text-sm leading-relaxed">
        {exchanges.length === 0 && (
          <p className="italic" style={{ color: 'var(--color-ink-faded)' }}>
            Ask anything about Nigmanand&apos;s experience, skills, or projects — the book will answer from its own
            pages.
          </p>
        )}
        {exchanges.map((ex, i) => (
          <div key={i} className="mb-4">
            <p className="mb-1 font-semibold">{ex.question}</p>
            <p>{ex.answer || '…'}</p>
          </div>
        ))}
        {error && <p style={{ color: '#8a2f1f' }}>{error}</p>}
      </div>

      <div className="mt-3 flex items-center gap-3">
        <Bookworm state={mascotState} />
        <form onSubmit={handleSubmit} className="flex flex-1 gap-2">
          <input
            ref={inputRef}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={indexStatus !== 'ready' || busy}
            placeholder="What has he built with LLMs?"
            className="flex-1 border-b bg-transparent px-1 py-1 text-sm outline-none"
            style={{ borderColor: 'var(--color-ink-faded)' }}
          />
          <button
            type="submit"
            disabled={indexStatus !== 'ready' || busy}
            className="text-xs uppercase tracking-wide disabled:opacity-40"
            style={{ color: 'var(--color-gold)' }}
          >
            Ask
          </button>
        </form>
      </div>
    </div>
  );
}
