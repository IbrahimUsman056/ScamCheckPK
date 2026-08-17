import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getReportForModeration,
  verifyReport,
  rejectReport,
  requestInfo,
  flagSuspicious,
  addModerationNote,
} from '../../services/moderation.service';
import { getEvidenceForReport, openEvidenceFile } from '../../services/evidence.service';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';

export default function ReportReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [note, setNote] = useState('');
  const [actionLoading, setActionLoading] = useState('');
  const [error, setError] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['moderationReport', id],
    queryFn: () => getReportForModeration(id),
  });

  const { data: evidenceData } = useQuery({
    queryKey: ['evidence', id],
    queryFn: () => getEvidenceForReport(id),
  });

  const report = data?.data.report;
  const evidence = evidenceData?.data.evidence || [];

  const runAction = async (actionFn, successMessage) => {
    setError('');
    setActionLoading(actionFn.name);
    try {
      await actionFn(id, note);
      await queryClient.invalidateQueries({ queryKey: ['moderationReport', id] });
      await queryClient.invalidateQueries({ queryKey: ['moderationQueue'] });
      setNote('');
      if (successMessage === 'redirect') {
        navigate('/moderator');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed.');
    } finally {
      setActionLoading('');
    }
  };

  if (isLoading) return <p className="text-slate-500">Loading...</p>;
  if (!report) return <p className="text-red-600">Report not found.</p>;

  const canReview = ['pending', 'under_review'].includes(report.status);

  return (
    <div className="max-w-3xl">
      <button onClick={() => navigate('/moderator')} className="text-sm text-slate-500 hover:underline mb-4">
        ← Back to Queue
      </button>

      <div className="rounded-lg border bg-white p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-lg font-semibold">{report.category?.name || 'Uncategorized'}</h2>
          <div className="flex items-center gap-2">
            <PriorityBadge priority={report.priority} />
            <StatusBadge status={report.status} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm border-t pt-4">
          <div>
            <p className="text-slate-500">Identifier Type</p>
            <p className="font-medium capitalize">{report.identifierId?.type}</p>
          </div>
          <div>
            <p className="text-slate-500">Amount Lost</p>
            <p className="font-medium">Rs. {report.amountLost.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-slate-500">Platform</p>
            <p className="font-medium">{report.platform || '—'}</p>
          </div>
          <div>
            <p className="text-slate-500">City</p>
            <p className="font-medium">{report.city || '—'}</p>
          </div>
          <div>
            <p className="text-slate-500">Current Risk</p>
            <p className="font-medium">
              {report.identifierId?.riskLevel} ({report.identifierId?.currentRiskScore}/100)
            </p>
          </div>
          <div>
            <p className="text-slate-500">Reporter</p>
            <p className="font-medium">{report.reporterSummary}</p>
          </div>
        </div>

        <div className="border-t pt-4">
          <p className="text-slate-500 text-sm mb-1">Description</p>
          <p className="text-sm">{report.description}</p>
        </div>

        {evidence.length > 0 && (
          <div className="border-t pt-4">
            <p className="text-slate-500 text-sm mb-2">Evidence</p>
            <div className="flex flex-wrap gap-2">
              {evidence.map((e) => (
                <button
                  key={e.id}
                  onClick={() => openEvidenceFile(e.id)}
                  className="text-xs rounded-lg border px-3 py-1.5 hover:bg-slate-50"
                >
                  {e.originalFilename} {e.duplicateFlagged && '(possible duplicate)'}
                </button>
              ))}
            </div>
          </div>
        )}

        {report.moderationNotes?.length > 0 && (
          <div className="border-t pt-4">
            <p className="text-slate-500 text-sm mb-2">Moderation Notes</p>
            <ul className="space-y-1.5">
              {report.moderationNotes.map((n, i) => (
                <li key={i} className="text-sm bg-slate-50 rounded-lg px-3 py-2">
                  {n.note}
                  <span className="text-xs text-slate-400 block">
                    {new Date(n.addedAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {canReview ? (
          <div className="border-t pt-4 space-y-3">
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note (required for reject / request-info)"
              rows={3}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />

            {error && <p className="text-red-600 text-sm">{error}</p>}

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => runAction((rid, n) => verifyReport(rid, n), 'redirect')}
                disabled={!!actionLoading}
                className="rounded-lg bg-green-600 text-white px-4 py-2 text-sm font-medium disabled:opacity-50"
              >
                Verify
              </button>
              <button
                onClick={() => runAction((rid, n) => rejectReport(rid, n), 'redirect')}
                disabled={!!actionLoading}
                className="rounded-lg bg-red-600 text-white px-4 py-2 text-sm font-medium disabled:opacity-50"
              >
                Reject
              </button>
              <button
                onClick={() => runAction((rid, n) => requestInfo(rid, n))}
                disabled={!!actionLoading}
                className="rounded-lg border px-4 py-2 text-sm font-medium disabled:opacity-50"
              >
                Request Info
              </button>
              <button
                onClick={() => runAction((rid, n) => flagSuspicious(rid, n))}
                disabled={!!actionLoading}
                className="rounded-lg border border-orange-300 text-orange-700 px-4 py-2 text-sm font-medium disabled:opacity-50"
              >
                Flag Suspicious
              </button>
              <button
                onClick={() => runAction((rid, n) => addModerationNote(rid, n))}
                disabled={!!actionLoading || !note}
                className="rounded-lg border px-4 py-2 text-sm font-medium disabled:opacity-50"
              >
                Add Note Only
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500 border-t pt-4">
            This report has already been {report.status} — no further review actions available.
          </p>
        )}
      </div>
    </div>
  );
}