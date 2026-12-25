import { useEffect, useState } from 'react';
import type { AuditLogEntry } from 'shared';
import { AuditLogsApi } from '../api/client';
import { Card } from '../components/ui';

export function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);

  useEffect(() => {
    AuditLogsApi.list().then(setLogs);
  }, []);

  return (
    <Card title="Audit Logs">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="text-black/50">
            <th className="py-2">When</th>
            <th className="py-2">Actor</th>
            <th className="py-2">Action</th>
            <th className="py-2">Summary</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log._id} className="border-t border-black/5">
              <td className="py-2">{new Date(log.createdAt).toLocaleString()}</td>
              <td className="py-2">{log.actor}</td>
              <td className="py-2 capitalize">{log.action}</td>
              <td className="py-2">{log.summary}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {logs.length === 0 && <p className="text-sm text-black/50">No activity yet.</p>}
    </Card>
  );
}
