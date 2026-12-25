export function PrefacePage({ summary }: { summary: string }) {
  return (
    <div className="flex h-full w-full flex-col">
      <h2 className="mb-6 text-center text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
        Preface
      </h2>
      <p className="drop-cap flex-1 text-lg leading-relaxed">{summary}</p>
    </div>
  );
}
