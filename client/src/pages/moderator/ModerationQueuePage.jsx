import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getModerationQueue } from '../../services/moderation.service';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';

export default function ModerationQueuePage() {
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['moderationQueue', statusFilter],
    queryFn: () => getModerationQueue(statusFilter ? { status: statusFilter } : {}),
  });

  const reports = data?.data.reports || [];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Moderation Queue</h2>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border px-3 py-1.5 text-sm"
        >
          <option value="">Pending + Under Review</option>
          <option value="pending">Pending only</option>
          <option value="under_review">Under Review only</option>
        </select>
      </div>

      {isLoading && <p className="text-slate-500">Loading...</p>}
      {!isLoading && reports.length === 0 && (
        <p className="text-slate-500">No reports in the queue.</p>
      )}

      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Identifier Type</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Submitted</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-4 py-3">{r.category?.name || '—'}</td>
                <td className="px-4 py-3 capitalize">{r.identifierId?.type || '—'}</td>
                <td className="px-4 py-3">Rs. {r.amountLost.toLocaleString()}</td>
                <td className="px-4 py-3"><PriorityBadge priority={r.priority} /></td>
                <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                <td className="px-4 py-3 text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <Link to={`/moderator/reports/${r.id}`} className="text-brand font-medium hover:underline">
                    Review
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}