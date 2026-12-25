import { useEffect, useState } from 'react';
import type { Education } from 'shared';
import { EducationApi } from '../api/client';
import { Button, Card, Field, GhostButton, Input } from '../components/ui';

const EMPTY: Omit<Education, '_id'> = {
  institution: '',
  degree: '',
  location: '',
  startDate: '',
  endDate: '',
  order: 0,
};

export function EducationPage() {
  const [items, setItems] = useState<Education[]>([]);
  const [draft, setDraft] = useState(EMPTY);

  function refresh() {
    EducationApi.list().then(setItems);
  }

  useEffect(refresh, []);

  async function handleAdd() {
    if (!draft.institution.trim()) return;
    await EducationApi.create({ ...draft, order: items.length });
    setDraft(EMPTY);
    refresh();
  }

  async function handleRemove(id: string) {
    await EducationApi.remove(id);
    refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <Card title="Add education entry">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Institution">
            <Input value={draft.institution} onChange={(e) => setDraft({ ...draft, institution: e.target.value })} />
          </Field>
          <Field label="Degree">
            <Input value={draft.degree} onChange={(e) => setDraft({ ...draft, degree: e.target.value })} />
          </Field>
          <Field label="Location">
            <Input value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} />
          </Field>
          <Field label="Start date">
            <Input value={draft.startDate} onChange={(e) => setDraft({ ...draft, startDate: e.target.value })} />
          </Field>
          <Field label="End date">
            <Input value={draft.endDate} onChange={(e) => setDraft({ ...draft, endDate: e.target.value })} />
          </Field>
        </div>
        <Button className="mt-3" onClick={handleAdd}>
          Add entry
        </Button>
      </Card>

      {items.map((entry) => (
        <Card key={entry._id} title={entry.institution}>
          <p className="mb-1 text-sm text-black/70">{entry.degree}</p>
          <p className="mb-3 text-xs uppercase tracking-wide text-black/50">
            {entry.startDate} – {entry.endDate}
          </p>
          <GhostButton onClick={() => handleRemove(entry._id!)}>Delete</GhostButton>
        </Card>
      ))}
    </div>
  );
}
