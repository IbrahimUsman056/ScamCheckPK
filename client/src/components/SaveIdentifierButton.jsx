import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { saveIdentifier } from '../services/savedIdentifier.service';
import { useAuth } from '../hooks/useAuth';

export default function SaveIdentifierButton({ type, value }) {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);
  const [label, setLabel] = useState('');
  const [showInput, setShowInput] = useState(false);
  const [error, setError] = useState('');

  if (!isAuthenticated) return null;

  const handleSave = async () => {
    setError('');
    try {
      await saveIdentifier({ type, value, label });
      setSaved(true);
      setShowInput(false);
      await queryClient.invalidateQueries({ queryKey: ['savedIdentifiers'] });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save.');
    }
  };

  if (saved) {
    return <p className="text-sm text-green-600">Saved to your dashboard.</p>;
  }

  return (
    <div>
      {showInput ? (
        <div className="flex items-center gap-2">
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Label (optional, e.g. Seller A)"
            className="text-sm rounded-lg border px-3 py-1.5"
          />
          <button onClick={handleSave} className="text-sm text-brand font-medium hover:underline">
            Save
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShowInput(true)}
          className="text-sm text-brand font-medium hover:underline"
        >
          Save this search
        </button>
      )}
      {error && <p className="text-red-600 text-xs mt-1">{error}</p>}
    </div>
  );
}