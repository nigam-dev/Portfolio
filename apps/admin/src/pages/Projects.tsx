import { useEffect, useState } from 'react';
import type { Project } from 'shared';
import { ProjectsApi } from '../api/client';
import { Button, Card, Field, GhostButton, Input, Textarea } from '../components/ui';

const EMPTY: Omit<Project, '_id'> = {
  slug: '',
  title: '',
  subtitle: '',
  bullets: [],
  technologies: [],
  order: 0,
  published: true,
};

export function ProjectsPage() {
  const [items, setItems] = useState<Project[]>([]);
  const [draft, setDraft] = useState(EMPTY);
  const [bulletsText, setBulletsText] = useState('');
  const [techText, setTechText] = useState('');

  function refresh() {
    ProjectsApi.listAdmin().then(setItems);
  }

  useEffect(refresh, []);

  async function handleAdd() {
    if (!draft.title.trim()) return;
    const slug = draft.slug.trim() || draft.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await ProjectsApi.create({
      ...draft,
      slug,
      bullets: bulletsText.split('\n').map((b) => b.trim()).filter(Boolean),
      technologies: techText.split(',').map((t) => t.trim()).filter(Boolean),
      order: items.length,
    });
    setDraft(EMPTY);
    setBulletsText('');
    setTechText('');
    refresh();
  }

  async function handleRemove(id: string) {
    await ProjectsApi.remove(id);
    refresh();
  }

  async function togglePublished(project: Project) {
    await ProjectsApi.update(project._id!, { published: !project.published });
    refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <Card title="Add a new project (appears as a new page in the book)">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Title">
            <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </Field>
          <Field label="Subtitle">
            <Input value={draft.subtitle} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} />
          </Field>
        </div>
        <div className="mt-3">
          <Field label="Bullets (one per line)">
            <Textarea rows={5} value={bulletsText} onChange={(e) => setBulletsText(e.target.value)} />
          </Field>
        </div>
        <div className="mt-3">
          <Field label="Technologies (comma separated)">
            <Input value={techText} onChange={(e) => setTechText(e.target.value)} />
          </Field>
        </div>
        <Button className="mt-3" onClick={handleAdd}>
          Add project
        </Button>
      </Card>

      {items.map((project) => (
        <Card key={project._id} title={project.title}>
          <p className="mb-2 italic text-sm text-black/60">{project.subtitle}</p>
          <ul className="mb-3 list-disc pl-5 text-sm text-black/70">
            {project.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
          <div className="mb-3 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span key={tech} className="rounded-full bg-black/5 px-2 py-0.5 text-xs">
                {tech}
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <GhostButton onClick={() => togglePublished(project)}>
              {project.published ? 'Unpublish' : 'Publish'}
            </GhostButton>
            <GhostButton onClick={() => handleRemove(project._id!)}>Delete</GhostButton>
          </div>
        </Card>
      ))}
    </div>
  );
}
