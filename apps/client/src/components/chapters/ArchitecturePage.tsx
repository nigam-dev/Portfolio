import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import { useActivePage } from '../../context/ActivePageContext';

const nodeStyle = {
  border: '1px solid var(--color-ink-faded)',
  background: 'var(--color-parchment)',
  color: 'var(--color-ink)',
  fontFamily: 'var(--font-serif-body)',
  fontSize: 12,
  borderRadius: 4,
  padding: 8,
};

const groupStyle = {
  border: '1px dashed var(--color-ink-faded)',
  background: 'transparent',
  fontFamily: 'var(--font-serif-body)',
  fontSize: 11,
  color: 'var(--color-ink-faded)',
};

const rawNodes = [
  {
    id: 'visitor-group',
    position: { x: 0, y: 0 },
    data: { label: "Visitor's browser" },
    style: { ...groupStyle, width: 280, height: 220 },
  },
  {
    id: 'client',
    parentId: 'visitor-group',
    extent: 'parent' as const,
    position: { x: 20, y: 40 },
    data: { label: 'React book (react-pageflip)' },
    style: { ...nodeStyle, width: 220 },
  },
  {
    id: 'embeddings',
    parentId: 'visitor-group',
    extent: 'parent' as const,
    position: { x: 20, y: 130 },
    data: { label: 'In-browser embeddings (transformers.js)' },
    style: { ...nodeStyle, width: 220 },
  },
  {
    id: 'admin',
    position: { x: 0, y: 280 },
    data: { label: 'Admin CMS (React)' },
    style: { ...nodeStyle, width: 220 },
  },
  {
    id: 'server-group',
    position: { x: 360, y: 0 },
    data: { label: 'Server (NestJS)' },
    style: { ...groupStyle, width: 280, height: 360 },
  },
  {
    id: 'api',
    parentId: 'server-group',
    extent: 'parent' as const,
    position: { x: 20, y: 40 },
    data: { label: 'REST API (/profile, /skills, /ask, …)' },
    style: { ...nodeStyle, width: 220 },
  },
  {
    id: 'mongo',
    parentId: 'server-group',
    extent: 'parent' as const,
    position: { x: 20, y: 130 },
    data: { label: 'MongoDB (content + audit log)' },
    style: { ...nodeStyle, width: 220 },
  },
  {
    id: 'redis',
    parentId: 'server-group',
    extent: 'parent' as const,
    position: { x: 20, y: 220 },
    data: { label: 'Redis (cache, rate limits, analytics)' },
    style: { ...nodeStyle, width: 220 },
  },
  {
    id: 'deepseek',
    position: { x: 720, y: 60 },
    data: { label: 'DeepSeek (chat completion)' },
    style: { ...nodeStyle, width: 200 },
  },
];

const rawEdges = [
  { id: 'client-api', source: 'client', target: 'api', label: 'fetch content' },
  { id: 'embeddings-api', source: 'embeddings', target: 'api', label: 'ask + top chunks' },
  { id: 'admin-api', source: 'admin', target: 'api', label: 'JWT CRUD' },
  { id: 'api-mongo', source: 'api', target: 'mongo' },
  { id: 'api-redis', source: 'api', target: 'redis' },
  { id: 'api-deepseek', source: 'api', target: 'deepseek', label: 'stream answer' },
];

type FlowModule = typeof import('@xyflow/react');

export function ArchitecturePage({ pageIndex }: { pageIndex: number }) {
  const activePage = useActivePage();
  const isActive = activePage === pageIndex;
  const [flow, setFlow] = useState<FlowModule | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (!isActive || flow) return;
    let cancelled = false;
    setLoadFailed(false);
    // Dynamically imported: @xyflow/react only needs to load once a visitor
    // actually opens this page, not as part of the initial book bundle. A
    // dynamic import can fail (a transient chunk-load error on a flaky
    // connection) — without a .catch() here, that left this page stuck on
    // "Unfurling the diagram…" forever with no way to recover.
    Promise.all([import('@xyflow/react'), import('@xyflow/react/dist/style.css')])
      .then(([mod]) => {
        if (!cancelled) setFlow(mod);
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [isActive, flow, retryToken]);

  return (
    <div className="flex h-full w-full flex-col">
      <h2 className="mb-2 text-center text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
        How This Book Works
      </h2>
      <p className="mb-3 text-center text-xs italic" style={{ color: 'var(--color-ink-faded)' }}>
        The architecture behind the Ask the Book feature.
      </p>
      <div className="flex-1" style={{ minHeight: 320 }}>
        {flow ? (
          <FlowDiagram flow={flow} />
        ) : loadFailed ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <p className="text-xs italic" style={{ color: 'var(--color-ink-faded)' }}>
              The diagram couldn&apos;t load.
            </p>
            <button
              type="button"
              className="text-xs underline"
              style={{ color: 'var(--color-gold)' }}
              onClick={() => setRetryToken((t) => t + 1)}
            >
              Try again
            </button>
          </div>
        ) : (
          <p className="text-center text-xs italic" style={{ color: 'var(--color-ink-faded)' }}>
            Unfurling the diagram…
          </p>
        )}
      </div>
    </div>
  );
}

function FlowDiagram({ flow }: { flow: FlowModule }) {
  const { ReactFlow, Background, Position } = flow as unknown as {
    ReactFlow: ComponentType<any>;
    Background: ComponentType<any>;
    Position: { Left: string; Right: string };
  };

  const edges = rawEdges.map((e) => ({
    ...e,
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    style: { stroke: 'var(--color-ink-faded)' },
    labelStyle: { fontFamily: 'var(--font-serif-body)', fontSize: 11, fill: 'var(--color-ink)' },
  }));

  return (
    <ReactFlow
      nodes={rawNodes}
      edges={edges}
      fitView
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={false}
      proOptions={{ hideAttribution: true }}
    >
      <Background color="var(--color-ink-faded)" gap={16} />
    </ReactFlow>
  );
}
