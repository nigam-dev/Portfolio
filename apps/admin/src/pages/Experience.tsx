import { useEffect, useState } from 'react';
import type { Experience } from 'shared';
import { ExperienceApi } from '../api/client';
import { Button, Card, Field, GhostButton, Input, Textarea } from '../components/ui';

const EMPTY: Omit<Experience, '_id'> = {
  role: '',
  organization: '',
  location: '',
  startDate: '',
  endDate: '',
  isCurrent: false,
  bullets: [],
  order: 0,
};

export function ExperiencePage() {
  const [items, setItems] = useState<Experience[]>([]);
  const [draft, setDraft] = useState(EMPTY);
  const [bulletsText, setBulletsText] = useState('');

  function refresh() {
    ExperienceApi.list().then(setItems);
  }

  useEffect(refresh, []);

  async function handleAdd() {
    if (!draft.role.trim() || !draft.organization.trim()) return;
    await ExperienceApi.create({
      ...draft,
      bullets: bulletsText.split('\n').map((b) => b.trim()).filter(Boolean),
      order: items.length,
    });
    setDraft(EMPTY);
    setBulletsText('');
    refresh();
  }

  async function handleRemove(id: string) {
    await ExperienceApi.remove(id);
    refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <Card title="Add experience entry">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Role">
            <Input value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })} />
          </Field>
          <Field label="Organization">
            <Input value={draft.organization} onChange={(e) => setDraft({ ...draft, organization: e.target.value })} />
          </Field>
          <Field label="Location">
            <Input value={draft.location ?? ''} onChange={(e) => setDraft({ ...draft, location: e.target.value })} />
          </Field>
          <Field label="Start date">
            <Input value={draft.startDate} onChange={(e) => setDraft({ ...draft, startDate: e.target.value })} />
          </Field>
          <Field label="End date (blank if current)">
            <Input value={draft.endDate ?? ''} onChange={(e) => setDraft({ ...draft, endDate: e.target.value })} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.isCurrent}
              onChange={(e) => setDraft({ ...draft, isCurrent: e.target.checked })}
            />
            Current role
          </label>
        </div>
        <div className="mt-3">
          <Field label="Bullets (one per line)">
            <Textarea rows={5} value={bulletsText} onChange={(e) => setBulletsText(e.target.value)} />
          </Field>
        </div>
        <Button className="mt-3" onClick={handleAdd}>
          Add entry
        </Button>
      </Card>

      {items.map((entry) => (
        <Card key={entry._id} title={`${entry.role} — ${entry.organization}`}>
          <p className="mb-2 text-xs uppercase tracking-wide text-black/50">
            {entry.startDate} – {entry.isCurrent ? 'Present' : entry.endDate}
          </p>
          <ul className="mb-3 list-disc pl-5 text-sm text-black/70">
            {entry.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
          <GhostButton onClick={() => handleRemove(entry._id!)}>Delete</GhostButton>
        </Card>
      ))}
    </div>
  );
}
