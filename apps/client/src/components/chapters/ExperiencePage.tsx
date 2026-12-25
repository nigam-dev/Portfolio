import type { Experience } from 'shared';

export function ExperiencePage({ experience }: { experience: Experience }) {
  return (
    <div className="flex h-full w-full flex-col overflow-y-auto">
      <h2 className="text-xl" style={{ fontFamily: 'var(--font-display)' }}>
        {experience.role}
      </h2>
      <p className="mb-1 italic" style={{ color: 'var(--color-ink-faded)' }}>
        {experience.organization}
      </p>
      <p className="mb-4 text-xs uppercase tracking-wide" style={{ color: 'var(--color-gold)' }}>
        {experience.startDate} &ndash; {experience.isCurrent ? 'Present' : experience.endDate}
        {experience.location ? ` · ${experience.location}` : ''}
      </p>
      <ul className="flex flex-1 flex-col gap-3 text-sm leading-relaxed">
        {experience.bullets.map((bullet, i) => (
          <li key={i} className="flex gap-2">
            <span style={{ color: 'var(--color-gold)' }}>&#10070;</span>
            <span>{bullet}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
