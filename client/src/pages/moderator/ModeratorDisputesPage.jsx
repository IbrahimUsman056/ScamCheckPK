import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getDisputeQueue, resolveDispute } from '../../services/moderation.service';

export default function ModeratorDisputesPage() {
  const queryClient = useQueryClient();
  const [resolutionText, setResolutionText] = useState({});
  const [actionLoading, setActionLoading] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['disputeQueue'],
    queryFn: getDisputeQueue,
  });

  const disputes = data?.data.disputes || [];

  const handleResolve = async (disputeId, outcome) => {
    setActionLoading(disputeId + outcome);
    try {
      await resolveDispute(disputeId, {
        outcome,
        resolution: resolutionText[disputeId] || '',
      });
      await queryClient.invalidateQueries({ queryKey: ['disputeQueue'] });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to resolve dispute.');
    } finally {
      setActionLoading('');
    }
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Dispute Queue</h2>

      {isLoading && <p className="text-slate-500">Loading...</p>}
      {!isLoading && disputes.length === 0 && <p className="text-slate-500">No open disputes.</p>}

      <div className="space-y-4">
        {disputes.map((d) => (
          <div key={d.id} className="rounded-lg border bg-white p-4">
            <p className="font-semibold text-sm">{d.reason}</p>
            <p className="text-sm text-slate-600 mt-1">{d.description}</p>
            <span className="inline-block mt-2 text-xs rounded-full bg-slate-100 px-2 py-0.5 capitalize">
              {d.status}
            </span>

            <textarea
              value={resolutionText[d.id] || ''}
              onChange={(e) => setResolutionText({ ...resolutionText, [d.id]: e.target.value })}
              placeholder="Resolution note sent to the person who filed this dispute"
              rows={2}
              className="w-full rounded-lg border px-3 py-2 text-sm mt-3"
            />

            <div className="flex gap-2 mt-2">
              <button
                onClick={() => handleResolve(d.id, 'uphold')}
                disabled={!!actionLoading}
                className="rounded-lg bg-green-600 text-white px-4 py-1.5 text-sm font-medium disabled:opacity-50"
              >
                Uphold Report
              </button>
              <button
                onClick={() => handleResolve(d.id, 'reject_report')}
                disabled={!!actionLoading}
                className="rounded-lg bg-red-600 text-white px-4 py-1.5 text-sm font-medium disabled:opacity-50"
              >
                Accept Dispute (Reject Report)
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}