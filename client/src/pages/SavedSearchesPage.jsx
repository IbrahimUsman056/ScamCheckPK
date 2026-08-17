import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getSavedIdentifiers, deleteSavedIdentifier } from '../services/savedIdentifier.service';
import RiskBadge from '../components/RiskBadge';

export default function SavedSearchesPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['savedIdentifiers'],
    queryFn: getSavedIdentifiers,
  });

  const handleDelete = async (id) => {
    await deleteSavedIdentifier(id);
    await queryClient.invalidateQueries({ queryKey: ['savedIdentifiers'] });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Saved Searches</h1>

      {isLoading && <p className="text-slate-500">Loading...</p>}

      {data && data.data.saved.length === 0 && (
        <p className="text-slate-500">
          You have not saved any identifiers yet. Save one from a search result page.
        </p>
      )}

      <div className="space-y-3">
        {data?.data.saved.map((s) => (
          <div key={s.id} className="rounded-lg border bg-white p-4 flex items-center justify-between gap-4 flex-wrap">
            <div>
              {s.label && <p className="text-sm text-slate-500">{s.label}</p>}
              <p className="font-mono font-semibold">{s.identifier.maskedIdentifier}</p>
              <p className="text-xs text-slate-400 mt-1">{s.identifier.reportCount} report(s)</p>
            </div>
            <div className="flex items-center gap-3">
              <RiskBadge level={s.identifier.riskLevel} score={s.identifier.riskScore} />
              <button
                onClick={() => handleDelete(s.id)}
                className="text-sm text-red-600 hover:underline"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}