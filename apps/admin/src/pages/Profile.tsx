import { useEffect, useState } from 'react';
import type { Profile } from 'shared';
import { ProfileApi } from '../api/client';
import { Button, Card, Field, Input, Textarea } from '../components/ui';

export function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    ProfileApi.get().then(setProfile);
  }, []);

  if (!profile) return <p className="text-sm text-black/60">Loading…</p>;

  async function handleSave() {
    if (!profile) return;
    setSaving(true);
    try {
      const updated = await ProfileApi.update(profile);
      setProfile(updated);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card title="Profile">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Name">
          <Input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
        </Field>
        <Field label="Title">
          <Input value={profile.title} onChange={(e) => setProfile({ ...profile, title: e.target.value })} />
        </Field>
        <Field label="Location">
          <Input value={profile.location} onChange={(e) => setProfile({ ...profile, location: e.target.value })} />
        </Field>
        <Field label="Email">
          <Input value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
        </Field>
        <Field label="Phone">
          <Input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
        </Field>
        <Field label="LinkedIn URL">
          <Input value={profile.linkedinUrl} onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })} />
        </Field>
        <Field label="GitHub URL">
          <Input value={profile.githubUrl} onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })} />
        </Field>
      </div>
      <div className="mt-4">
        <Field label="Summary">
          <Textarea
            rows={6}
            value={profile.summary}
            onChange={(e) => setProfile({ ...profile, summary: e.target.value })}
          />
        </Field>
      </div>
      <Button className="mt-4" onClick={handleSave} disabled={saving}>
        {saving ? 'Saving…' : 'Save changes'}
      </Button>
    </Card>
  );
}
