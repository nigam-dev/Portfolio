import { useEffect, useState } from 'react';
import type { Skill, SkillCategory } from 'shared';
import { SkillsApi } from '../api/client';
import { Button, Card, GhostButton, Input } from '../components/ui';

const CATEGORIES: SkillCategory[] = [
  'Programming Languages',
  'AI/LLM Engineering',
  'Backend Development',
  'Databases and Data Systems',
  'Cloud and Engineering',
  'Frontend',
];

export function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SkillCategory>(CATEGORIES[0]);

  function refresh() {
    SkillsApi.list().then(setSkills);
  }

  useEffect(refresh, []);

  async function handleAdd() {
    if (!name.trim()) return;
    await SkillsApi.create({ name: name.trim(), category, order: skills.length });
    setName('');
    refresh();
  }

  async function handleRemove(id: string) {
    await SkillsApi.remove(id);
    refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <Card title="Add a skill">
        <div className="flex flex-wrap items-end gap-3">
          <Input placeholder="Skill name" value={name} onChange={(e) => setName(e.target.value)} className="max-w-xs" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as SkillCategory)}
            className="rounded border border-black/15 px-3 py-2 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <Button onClick={handleAdd}>Add</Button>
        </div>
      </Card>

      {CATEGORIES.map((cat) => {
        const items = skills.filter((s) => s.category === cat);
        if (items.length === 0) return null;
        return (
          <Card key={cat} title={cat}>
            <ul className="flex flex-wrap gap-2">
              {items.map((skill) => (
                <li key={skill._id} className="flex items-center gap-2 rounded-full bg-black/5 px-3 py-1 text-sm">
                  {skill.name}
                  <button
                    type="button"
                    onClick={() => handleRemove(skill._id!)}
                    className="text-black/40 hover:text-red-600"
                    aria-label={`Remove ${skill.name}`}
                  >
                    &times;
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        );
      })}
      {skills.length === 0 && <GhostButton disabled>No skills yet</GhostButton>}
    </div>
  );
}
