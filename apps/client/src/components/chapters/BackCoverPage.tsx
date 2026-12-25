import type { Profile } from 'shared';

export function BackCoverPage({ profile }: { profile: Profile }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 text-center">
      <p className="text-xs uppercase tracking-[0.3em]" style={{ color: 'var(--color-gold)' }}>
        Find the author
      </p>
      <div className="h-px w-16" style={{ background: 'var(--color-gold)' }} aria-hidden />
      <p style={{ color: 'var(--color-parchment-dark)' }}>{profile.email}</p>
      {profile.phone && <p style={{ color: 'var(--color-parchment-dark)' }}>{profile.phone}</p>}
      <div className="mt-4 flex gap-4 text-sm">
        {profile.linkedinUrl && (
          <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="gold-foil">
            LinkedIn
          </a>
        )}
        {profile.githubUrl && (
          <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="gold-foil">
            GitHub
          </a>
        )}
      </div>
    </div>
  );
}
