import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAuditLogs } from '../../services/security.service';

export default function AdminAuditLogsPage() {
  const [actionFilter, setActionFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['auditLogs', actionFilter],
    queryFn: () => getAuditLogs(actionFilter ? { action: actionFilter } : {}),
  });

  const logs = data?.data.logs || [];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Audit Logs</h2>
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="rounded-lg border px-3 py-1.5 text-sm"
        >
          <option value="">All actions</option>
          <option value="REPORT_VERIFIED">Report Verified</option>
          <option value="REPORT_REJECTED">Report Rejected</option>
          <option value="REPORT_UNDER_REVIEW">Report Under Review</option>
          <option value="REPORT_FLAGGED_SUSPICIOUS">Report Flagged Suspicious</option>
          <option value="DISPUTE_RESOLVED">Dispute Resolved</option>
          <option value="USER_SUSPENDED">User Suspended</option>
          <option value="USER_BANNED">User Banned</option>
          <option value="USER_RESTORED">User Restored</option>
          <option value="USER_ROLE_CHANGED">User Role Changed</option>
          <option value="IDENTIFIER_BLOCKED">Identifier Blocked</option>
        </select>
      </div>

      {isLoading && <p className="text-slate-500">Loading...</p>}
      {!isLoading && logs.length === 0 && <p className="text-slate-500">No audit log entries.</p>}

      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Actor Role</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">IP</th>
              <th className="px-4 py-3">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log._id} className="border-t">
                <td className="px-4 py-3 font-medium">{log.action}</td>
                <td className="px-4 py-3 capitalize">{log.actor?.role}</td>
                <td className="px-4 py-3 text-slate-500">
                  {log.target?.type ? `${log.target.type} · ${log.target.id}` : '—'}
                </td>
                <td className="px-4 py-3 text-slate-500">{log.ip || '—'}</td>
                <td className="px-4 py-3 text-slate-500">{new Date(log.timestamp).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}