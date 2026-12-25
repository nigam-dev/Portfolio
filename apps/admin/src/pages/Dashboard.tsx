import { Link } from 'react-router-dom';
import { Card } from '../components/ui';

const SECTIONS = [
  { to: '/profile', label: 'Profile', description: 'Name, title, summary, contact details' },
  { to: '/skills', label: 'Skills', description: 'The Index of Skills chapter' },
  { to: '/experience', label: 'Experience', description: 'Journal-style role entries' },
  { to: '/projects', label: 'Projects', description: 'Project stories, add a new one anytime' },
  { to: '/education', label: 'Education', description: 'Degrees and certificates' },
  { to: '/audit-logs', label: 'Audit Logs', description: 'Who changed what, and when' },
  { to: '/analytics', label: 'Analytics', description: 'Which chapters visitors read most' },
];

export function DashboardPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Welcome back</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((section) => (
          <Link key={section.to} to={section.to}>
            <Card title={section.label}>
              <p className="text-sm text-black/60">{section.description}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
