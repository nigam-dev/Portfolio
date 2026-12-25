import type { Project } from 'shared';

export function ProjectPage({ project }: { project: Project }) {
  return (
    <div className="flex h-full w-full flex-col overflow-y-auto">
      <h2 className="text-xl" style={{ fontFamily: 'var(--font-display)' }}>
        {project.title}
      </h2>
      <p className="mb-6 italic" style={{ color: 'var(--color-ink-faded)' }}>
        {project.subtitle}
      </p>
      <ul className="flex flex-col gap-4 text-sm" style={{ lineHeight: 1.7 }}>
        {project.bullets.map((bullet, i) => (
          <li key={i} className="flex gap-3">
            <span className="mt-0.5 shrink-0" style={{ color: 'var(--color-gold)' }}>
              &#10070;
            </span>
            <span>{bullet}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        {project.technologies.map((tech) => (
          <span
            key={tech}
            className="rounded-full border px-2 py-0.5 text-xs"
            style={{ borderColor: 'var(--color-gold)', color: 'var(--color-ink-faded)' }}
          >
            {tech}
          </span>
        ))}
      </div>
    </div>
  );
}
