import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getSearchHistory,
  deleteSearchHistoryItem,
  clearSearchHistory,
} from '../services/user.service';

export default function SearchHistoryPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['searchHistory'],
    queryFn: getSearchHistory,
  });

  const handleDeleteItem = async (id) => {
    await deleteSearchHistoryItem(id);
    await queryClient.invalidateQueries({ queryKey: ['searchHistory'] });
  };

  const handleClearAll = async () => {
    if (!window.confirm('Clear all search history?')) return;
    await clearSearchHistory();
    await queryClient.invalidateQueries({ queryKey: ['searchHistory'] });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Search History</h1>
        {data && data.data.history.length > 0 && (
          <button onClick={handleClearAll} className="text-sm text-red-600 hover:underline">
            Clear All
          </button>
        )}
      </div>

      {isLoading && <p className="text-slate-500">Loading...</p>}

      {data && data.data.history.length === 0 && (
        <p className="text-slate-500">No search history yet.</p>
      )}

      <div className="space-y-2">
        {data?.data.history.map((h) => (
          <div key={h.id} className="rounded-lg border bg-white px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium capitalize">{h.identifierType} search</p>
              <p className="text-xs text-slate-400">{new Date(h.searchedAt).toLocaleString()}</p>
            </div>
            <button onClick={() => handleDeleteItem(h.id)} className="text-sm text-red-600 hover:underline">
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}