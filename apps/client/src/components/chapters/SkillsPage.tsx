import type { Skill } from 'shared';

export function SkillsPage({ skills }: { skills: Skill[] }) {
  const byCategory = new Map<string, Skill[]>();
  for (const skill of skills) {
    const list = byCategory.get(skill.category) ?? [];
    list.push(skill);
    byCategory.set(skill.category, list);
  }

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto">
      <h2 className="mb-5 text-center text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
        Index of Skills
      </h2>
      <div className="flex flex-col gap-4 text-sm">
        {Array.from(byCategory.entries()).map(([category, items]) => (
          <div key={category}>
            <h3
              className="mb-1 text-sm font-semibold uppercase tracking-wide"
              style={{ color: 'var(--color-gold)' }}
            >
              {category}
            </h3>
            <p className="italic leading-snug" style={{ color: 'var(--color-ink-faded)' }}>
              {items.map((s) => s.name).join(' · ')}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
