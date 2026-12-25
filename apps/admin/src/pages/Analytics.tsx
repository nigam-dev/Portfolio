import { useEffect, useMemo, useState } from 'react';
import { AnalyticsApi } from '../api/client';
import type { AnalyticsSummary } from '../api/client';
import { Card } from '../components/ui';

const CHAPTER_LABELS: Record<string, string> = {
  cover: 'Cover',
  title: 'Title page',
  toc: 'Table of contents',
  preface: 'Preface',
  skills: 'Index of skills',
  experience: 'Experience',
  projects: 'Projects',
  education: 'Education',
  ask: 'Ask the book',
  architecture: 'How this book works',
  'back-cover': 'Back cover',
};

const BAR_COLOR = 'var(--color-brand)';

export function AnalyticsPage() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    AnalyticsApi.summary()
      .then(setSummary)
      .catch(() => setError('Could not load analytics.'));
  }, []);

  const sortedTotals = useMemo(() => {
    if (!summary) return [];
    return Object.entries(summary.totals).sort((a, b) => b[1] - a[1]);
  }, [summary]);

  const dailyTotals = useMemo(() => {
    if (!summary) return [];
    return summary.daily.map((d) => ({
      date: d.date,
      total: Object.values(d.views).reduce((sum, n) => sum + n, 0),
    }));
  }, [summary]);

  const totalViews = sortedTotals.reduce((sum, [, n]) => sum + n, 0);
  const topChapter = sortedTotals[0];

  if (error) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-semibold">Analytics</h1>
        <p className="text-sm text-black/60">{error}</p>
      </div>
    );
  }

  if (!summary) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-semibold">Analytics</h1>
        <p className="text-sm text-black/60">Loading…</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Analytics</h1>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <p className="text-sm text-black/60">Total chapter views (all time)</p>
          <p className="text-4xl font-semibold">{totalViews.toLocaleString()}</p>
        </Card>
        <Card>
          <p className="text-sm text-black/60">Most-read chapter</p>
          <p className="text-4xl font-semibold">
            {topChapter && topChapter[1] > 0 ? CHAPTER_LABELS[topChapter[0]] ?? topChapter[0] : '—'}
          </p>
        </Card>
      </div>

      <Card title="Views by chapter (all time)">
        <BarChart data={sortedTotals.map(([key, value]) => ({ label: CHAPTER_LABELS[key] ?? key, value }))} />
      </Card>

      <div className="mt-6">
        <Card title="Total views, last 14 days">
          <LineChart data={dailyTotals} />
        </Card>
      </div>
    </div>
  );
}

function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex flex-col gap-2">
      {data.map((d) => (
        <div key={d.label} className="flex items-center gap-3">
          <div className="w-36 shrink-0 text-right text-sm text-black/70">{d.label}</div>
          <div className="relative h-6 flex-1 rounded bg-black/5">
            <div
              className="h-6 rounded-r"
              style={{ width: `${(d.value / max) * 100}%`, backgroundColor: BAR_COLOR, maxHeight: 24 }}
            />
          </div>
          <div className="w-10 shrink-0 text-sm tabular-nums text-black/70">{d.value}</div>
        </div>
      ))}
    </div>
  );
}

function LineChart({ data }: { data: { date: string; total: number }[] }) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const width = 640;
  const height = 180;
  const padding = 24;
  const max = Math.max(1, ...data.map((d) => d.total));
  const stepX = data.length > 1 ? (width - padding * 2) / (data.length - 1) : 0;

  const points = data.map((d, i) => ({
    x: padding + i * stepX,
    y: height - padding - (d.total / max) * (height - padding * 2),
  }));

  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const handleMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = width / rect.width;
    const relativeX = (e.clientX - rect.left) * scaleX;
    const index = Math.round((relativeX - padding) / (stepX || 1));
    setHoverIndex(Math.max(0, Math.min(data.length - 1, index)));
  };

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full"
      onMouseMove={handleMove}
      onMouseLeave={() => setHoverIndex(null)}
    >
      <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#e5e3df" strokeWidth={1} />
      <path d={path} fill="none" stroke={BAR_COLOR} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      {hoverIndex !== null && points[hoverIndex] && (
        <g>
          <line
            x1={points[hoverIndex].x}
            y1={padding / 2}
            x2={points[hoverIndex].x}
            y2={height - padding}
            stroke="#e5e3df"
            strokeWidth={1}
          />
          <circle cx={points[hoverIndex].x} cy={points[hoverIndex].y} r={4} fill={BAR_COLOR} stroke="white" strokeWidth={2} />
          <text x={points[hoverIndex].x} y={padding / 2 - 4} textAnchor="middle" fontSize={11} fill="#444">
            {data[hoverIndex].date}: {data[hoverIndex].total}
          </text>
        </g>
      )}
    </svg>
  );
}
