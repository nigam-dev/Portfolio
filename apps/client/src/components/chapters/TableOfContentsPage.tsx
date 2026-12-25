interface TocEntry {
  label: string;
  pageNumber: number;
  onClick: () => void;
}

export function TableOfContentsPage({ entries }: { entries: TocEntry[] }) {
  return (
    <div className="flex h-full w-full flex-col">
      <h2
        className="mb-8 text-center text-2xl"
        style={{ fontFamily: 'var(--font-display)', color: 'var(--color-ink)' }}
      >
        Contents
      </h2>
      <ul className="flex flex-1 flex-col gap-4">
        {entries.map((entry) => (
          <li key={entry.label}>
            <button
              type="button"
              onClick={entry.onClick}
              className="flex w-full items-baseline justify-between gap-2 text-left transition hover:opacity-70"
              style={{ color: 'var(--color-ink)' }}
            >
              <span className="italic">{entry.label}</span>
              <span
                className="flex-1 border-b border-dotted mx-2"
                style={{ borderColor: 'var(--color-ink-faded)', transform: 'translateY(-4px)' }}
                aria-hidden
              />
              <span style={{ color: 'var(--color-gold)' }}>{entry.pageNumber}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
