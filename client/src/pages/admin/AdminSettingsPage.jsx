import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getSystemSettings, updateSystemSetting } from '../../services/admin.service';

const WEIGHT_LABELS = {
  verifiedReportPointsPerReport: 'Points per verified report',
  verifiedReportPointsCap: 'Max points from verified reports',
  pendingReportPointsPerReport: 'Points per pending report',
  pendingReportPointsCap: 'Max points from pending reports',
  uniqueReporterPointsEach: 'Points per additional unique reporter',
  uniqueReporterPointsCap: 'Max points from unique reporters',
  recencyPointsCap: 'Max points from recent activity',
  lossPointsCap: 'Max points from reported loss',
  lossPointsFullScaleAmount: 'Loss amount (PKR) that maxes out loss points',
  categorySeverityPointsCap: 'Max points from category severity',
  disputedReportPenaltyPerReport: 'Penalty per disputed report',
  disputedReportPenaltyCap: 'Max penalty from disputed reports',
  rejectedReportPenaltyPerReport: 'Penalty per rejected report',
  rejectedReportPenaltyCap: 'Max penalty from rejected reports',
};

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['systemSettings'],
    queryFn: getSystemSettings,
  });

  const [weights, setWeights] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const riskWeightsSetting = data?.data.settings.find((s) => s.key === 'risk_engine_weights');

  useEffect(() => {
    if (riskWeightsSetting) {
      setWeights(riskWeightsSetting.value);
    }
  }, [riskWeightsSetting]);

  const handleChange = (field, value) => {
    setWeights({ ...weights, [field]: Number(value) });
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg('');
    try {
      await updateSystemSetting('risk_engine_weights', weights);
      setSavedMsg('Saved. New risk calculations will use these weights immediately.');
      await queryClient.invalidateQueries({ queryKey: ['systemSettings'] });
    } catch (err) {
      setSavedMsg(err.response?.data?.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <p className="text-slate-500">Loading...</p>;

  if (!weights) {
    return (
      <p className="text-slate-500">
        Risk engine weights have not been seeded yet. Run{' '}
        <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">node src/utils/seedRiskWeights.js</code>{' '}
        on the server first.
      </p>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-semibold mb-1">Risk Engine Settings</h2>
      <p className="text-sm text-slate-500 mb-4">
        Adjust the point weights used to calculate identifier risk scores. Changes apply to all
        future recalculations immediately (verify/reject/dispute actions and the nightly decay
        job) — existing scores update the next time they're recalculated.
      </p>

      <div className="rounded-lg border bg-white p-4 space-y-3">
        {Object.entries(weights).map(([key, value]) => (
          <div key={key} className="flex items-center justify-between gap-4">
            <label className="text-sm text-slate-600">{WEIGHT_LABELS[key] || key}</label>
            <input
              type="number"
              value={value}
              onChange={(e) => handleChange(key, e.target.value)}
              className="w-28 rounded-lg border px-3 py-1.5 text-sm text-right"
            />
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded-lg bg-brand text-white px-5 py-2 text-sm font-medium disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
        {savedMsg && <p className="text-sm text-green-600">{savedMsg}</p>}
      </div>
    </div>
  );
}