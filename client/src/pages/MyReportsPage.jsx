import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getMyReports, withdrawReport } from '../services/report.service';
import { getEvidenceForReport } from '../services/evidence.service';
import { openEvidenceFile } from '../services/evidence.service';

import StatusBadge from '../components/StatusBadge';

function ReportEvidence({ reportId }) {
  const { data, isLoading } = useQuery({
    queryKey: ['evidence', reportId],
    queryFn: () => getEvidenceForReport(reportId),
  });

  if (isLoading) {
    return <p className="text-xs text-slate-400 mt-2">Loading evidence...</p>;
  }

  const evidence = data?.data.evidence || [];
  if (evidence.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 border-t pt-3">
      <p className="text-xs font-medium text-slate-500 mb-2">Attached Evidence</p>
      <div className="flex flex-wrap gap-2">
        {evidence.map((e) => (
          <button
            key={e.id}
            onClick={() => openEvidenceFile(e.id)}
            className="text-xs rounded-lg border px-3 py-1.5 hover:bg-slate-50 flex items-center gap-1"
          >
            <span>Attachment: {e.originalFilename}</span>
            {e.duplicateFlagged && (
              <span className="text-orange-600" title="Potential duplicate evidence detected">
                (flagged)
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function MyReportsPage() {
  const queryClient = useQueryClient();
  const [withdrawingId, setWithdrawingId] = useState(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['myReports'],
    queryFn: getMyReports,
  });

  const handleWithdraw = async (id) => {
    const confirmed = window.confirm('Withdraw this report? This cannot be undone.');
    if (!confirmed) {
      return;
    }

    setWithdrawingId(id);
    try {
      await withdrawReport(id);
      await queryClient.invalidateQueries({ queryKey: ['myReports'] });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to withdraw report.');
    } finally {
      setWithdrawingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-2xl font-bold mb-6">My Reports</h1>

      {isLoading && <p className="text-slate-500">Loading...</p>}
      {isError && <p className="text-red-600">Failed to load your reports.</p>}

      {data && data.data.reports.length === 0 && (
        <p className="text-slate-500">You have not submitted any reports yet.</p>
      )}

      <div className="space-y-3">
        {data?.data.reports.map((report) => (
          <div key={report.id} className="rounded-lg border bg-white p-4">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <p className="font-semibold">{report.category?.name || 'Uncategorized'}</p>
                <p className="text-sm text-slate-500">
                  {report.platform && `${report.platform} - `}
                  Rs. {report.amountLost.toLocaleString()} - {new Date(report.incidentDate).toLocaleDateString()}
                </p>
              </div>
              <StatusBadge status={report.status} />
            </div>

            <p className="text-sm text-slate-600 mt-2 line-clamp-2">{report.description}</p>

            <ReportEvidence reportId={report.id} />

            {report.status === 'pending' && (
              <button
                onClick={() => handleWithdraw(report.id)}
                disabled={withdrawingId === report.id}
                className="mt-3 text-sm text-red-600 hover:underline disabled:opacity-50"
              >
                {withdrawingId === report.id ? 'Withdrawing...' : 'Withdraw Report'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}