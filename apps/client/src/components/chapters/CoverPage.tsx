interface CoverPageProps {
  name: string;
  title: string;
}

export function CoverPage({ name, title }: CoverPageProps) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 text-center">
      <div
        className="h-16 w-16 rounded-full border-2"
        style={{ borderColor: 'var(--color-gold)' }}
        aria-hidden
      />
      <h1
        className="gold-foil text-4xl leading-tight sm:text-5xl"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {name}
      </h1>
      <p className="text-lg italic" style={{ color: 'var(--color-parchment-dark)' }}>
        {title}
      </p>
      <div className="mt-8 h-px w-24" style={{ background: 'var(--color-gold)' }} aria-hidden />
      <p className="text-xs uppercase tracking-[0.3em]" style={{ color: 'var(--color-parchment-dark)' }}>
        An Engineer&apos;s Book
      </p>
      <p className="cover-open-hint mt-10 text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--color-gold)' }}>
        Click the corner to open
      </p>
      <div className="cover-corner-hint" aria-hidden />
    </div>
  );
}
