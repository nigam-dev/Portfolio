export function LoadingScreen({ label = 'Opening the book…' }: { label?: string }) {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center gap-4 leather-texture">
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-transparent"
        style={{ borderTopColor: 'var(--color-gold)', borderRightColor: 'var(--color-gold)' }}
        aria-hidden
      />
      <p
        className="text-sm italic tracking-wide"
        style={{ color: 'var(--color-parchment-dark)', fontFamily: 'var(--font-display)' }}
      >
        {label}
      </p>
    </div>
  );
}
