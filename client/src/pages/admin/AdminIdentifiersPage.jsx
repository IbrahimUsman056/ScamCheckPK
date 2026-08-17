import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getHighRiskIdentifiers, blockIdentifier, unblockIdentifier } from '../../services/admin.service';
import RiskBadge from '../../components/RiskBadge';

export default function AdminIdentifiersPage() {
  const queryClient = useQueryClient();
  const [blockReason, setBlockReason] = useState({});

  const { data, isLoading } = useQuery({
    queryKey: ['highRiskIdentifiers'],
    queryFn: getHighRiskIdentifiers,
  });

  const identifiers = data?.data.identifiers || [];

  const handleBlock = async (id) => {
    const reason = blockReason[id];
    if (!reason) {
      alert('Please enter a reason before blocking.');
      return;
    }
    await blockIdentifier(id, reason);
    await queryClient.invalidateQueries({ queryKey: ['highRiskIdentifiers'] });
  };

  const handleUnblock = async (id) => {
    await unblockIdentifier(id);
    await queryClient.invalidateQueries({ queryKey: ['highRiskIdentifiers'] });
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">High-Risk Identifiers</h2>

      {isLoading && <p className="text-slate-500">Loading...</p>}
      {!isLoading && identifiers.length === 0 && (
        <p className="text-slate-500">No high-risk identifiers currently.</p>
      )}

      <div className="space-y-3">
        {identifiers.map((id) => (
          <div key={id._id} className="rounded-lg border bg-white p-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <p className="text-xs text-slate-400 uppercase">{id.type}</p>
                <p className="font-mono text-sm">{id.normalizedValue}</p>
              </div>
              <RiskBadge level={id.riskLevel} score={id.currentRiskScore} />
            </div>

            {id.blocklisted ? (
              <div className="mt-3 flex items-center justify-between bg-red-50 rounded-lg px-3 py-2">
                <p className="text-sm text-red-700">Blocked: {id.blockReason}</p>
                <button
                  onClick={() => handleUnblock(id._id)}
                  className="text-sm text-brand hover:underline"
                >
                  Unblock
                </button>
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-2">
                <input
                  value={blockReason[id._id] || ''}
                  onChange={(e) => setBlockReason({ ...blockReason, [id._id]: e.target.value })}
                  placeholder="Reason for blocking"
                  className="flex-1 rounded-lg border px-3 py-1.5 text-sm"
                />
                <button
                  onClick={() => handleBlock(id._id)}
                  className="rounded-lg bg-red-600 text-white px-4 py-1.5 text-sm font-medium"
                >
                  Block
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}