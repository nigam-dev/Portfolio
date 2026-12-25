import type { Education } from 'shared';

export function EducationPage({ education }: { education: Education[] }) {
  return (
    <div className="flex h-full w-full flex-col overflow-y-auto">
      <h2 className="mb-6 text-center text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
        Education
      </h2>
      <div className="flex flex-col gap-6">
        {education.map((entry) => (
          <div key={entry.institution}>
            <h3 className="text-base" style={{ fontFamily: 'var(--font-display)' }}>
              {entry.institution}
            </h3>
            <p className="italic text-sm" style={{ color: 'var(--color-ink-faded)' }}>
              {entry.degree}
            </p>
            <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--color-gold)' }}>
              {entry.startDate} &ndash; {entry.endDate}
              {entry.location ? ` · ${entry.location}` : ''}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
