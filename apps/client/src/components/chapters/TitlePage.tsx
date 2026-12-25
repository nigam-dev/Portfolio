import type { Profile } from 'shared';

export function TitlePage({ profile }: { profile: Profile }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-3xl" style={{ fontFamily: 'var(--font-display)' }}>
        {profile.name}
      </h1>
      <p className="italic" style={{ color: 'var(--color-ink-faded)' }}>
        {profile.title}
      </p>
      <div className="my-6 h-px w-32" style={{ background: 'var(--color-gold)' }} aria-hidden />
      <p className="text-sm" style={{ color: 'var(--color-ink-faded)' }}>
        {profile.location}
      </p>
      <p className="text-sm" style={{ color: 'var(--color-ink-faded)' }}>
        {profile.email}
        {profile.phone ? ` · ${profile.phone}` : ''}
      </p>
      <p className="mt-10 text-xs uppercase tracking-[0.3em]" style={{ color: 'var(--color-gold)' }}>
        Est. 2023
      </p>
    </div>
  );
}
