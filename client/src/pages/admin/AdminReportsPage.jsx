import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAllReports } from '../../services/admin.service';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';

export default function AdminReportsPage() {
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['adminReports', statusFilter],
    queryFn: () => getAllReports(statusFilter ? { status: statusFilter } : {}),
  });

  const reports = data?.data.reports || [];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">All Reports</h2>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border px-3 py-1.5 text-sm"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
          <option value="disputed">Disputed</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {isLoading && <p className="text-slate-500">Loading...</p>}

      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Identifier</th>
              <th className="px-4 py-3">Risk</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r._id} className="border-t">
                <td className="px-4 py-3">{r.category?.name || '—'}</td>
                <td className="px-4 py-3 capitalize">{r.identifierId?.type || '—'}</td>
                <td className="px-4 py-3">
                  {r.identifierId?.riskLevel} ({r.identifierId?.currentRiskScore})
                </td>
                <td className="px-4 py-3">Rs. {r.amountLost.toLocaleString()}</td>
                <td className="px-4 py-3"><PriorityBadge priority={r.priority} /></td>
                <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                <td className="px-4 py-3 text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}