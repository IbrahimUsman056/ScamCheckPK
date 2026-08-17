import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createDispute, getMyDisputes } from '../services/dispute.service';

export default function DisputesPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ reportId: '', reason: '', description: '', contactInfo: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['myDisputes'],
    queryFn: getMyDisputes,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await createDispute(formData);
      setShowForm(false);
      setFormData({ reportId: '', reason: '', description: '', contactInfo: '' });
      await queryClient.invalidateQueries({ queryKey: ['myDisputes'] });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit dispute.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Disputes</h1>
        <button onClick={() => setShowForm(!showForm)} className="text-sm text-brand hover:underline">
          {showForm ? 'Cancel' : 'File a Dispute'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-4 space-y-3 mb-6">
          <p className="text-xs text-slate-500">
            Use this if you believe a report against an identifier you own is incorrect. You will
            need the Report ID (visible in the report detail, added in a later phase) — for now,
            paste it from MongoDB or an admin/moderator reference.
          </p>
          <input
            placeholder="Report ID"
            value={formData.reportId}
            onChange={(e) => setFormData({ ...formData, reportId: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 text-sm"
            required
          />
          <input
            placeholder="Reason (short)"
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 text-sm"
            required
          />
          <textarea
            placeholder="Describe why this report is incorrect..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
            className="w-full rounded-lg border px-3 py-2 text-sm"
            required
          />
          <input
            placeholder="Contact info (optional)"
            value={formData.contactInfo}
            onChange={(e) => setFormData({ ...formData, contactInfo: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-brand text-white px-4 py-2 text-sm font-medium disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Dispute'}
          </button>
        </form>
      )}

      {isLoading && <p className="text-slate-500">Loading...</p>}
      {data && data.data.disputes.length === 0 && (
        <p className="text-slate-500">You have not filed any disputes.</p>
      )}

      <div className="space-y-2">
        {data?.data.disputes.map((d) => (
          <div key={d.id} className="rounded-lg border bg-white px-4 py-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">{d.reason}</p>
              <span className="text-xs rounded-full bg-slate-100 px-2 py-0.5 capitalize">{d.status}</span>
            </div>
            <p className="text-sm text-slate-600 mt-1">{d.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}