import { useState, useEffect, useRef } from 'react';
import { analyzeDescription } from '../services/ai.service';

/**
 * Advisory-only hints shown while the user writes their report description.
 * Debounced so we don't fire a request on every keystroke. Never blocks
 * submission, never auto-fills anything — the user decides what to do
 * with the suggestion, if anything.
 */
export default function ScamIndicatorHints({ description }) {
  const [result, setResult] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    setDismissed(false);

    if (!description || description.trim().length < 20) {
      setResult(null);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      try {
        const res = await analyzeDescription(description);
        setResult(res.data);
      } catch {
        // Silent failure — this is a non-critical advisory feature, never
        // block or disrupt the report form if analysis fails.
        setResult(null);
      }
    }, 1200);

    return () => clearTimeout(debounceRef.current);
  }, [description]);

  if (dismissed || !result || (result.indicators.length === 0 && !result.suggestedCategory)) {
    return null;
  }

  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium text-blue-800">Based on your description, we noticed:</p>
        <button
          onClick={() => setDismissed(true)}
          className="text-blue-400 hover:text-blue-600 text-xs shrink-0"
        >
          Dismiss
        </button>
      </div>

      {result.indicators.length > 0 && (
        <ul className="mt-2 space-y-1">
          {result.indicators.map((indicator, i) => (
            <li key={i} className="text-blue-700 flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-blue-400" />
              {indicator}
            </li>
          ))}
        </ul>
      )}

      {result.suggestedCategory && (
        <p className="mt-2 text-blue-700">
          This may match <strong>{result.suggestedCategory}</strong> ({result.confidence}% pattern
          match) — feel free to select it above if it fits.
        </p>
      )}

      <p className="mt-2 text-xs text-blue-500">
        This is an automated suggestion only and does not affect your report or anyone's risk
        score.
      </p>
    </div>
  );
}