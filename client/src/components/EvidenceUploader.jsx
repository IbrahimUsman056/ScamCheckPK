import { useState, useRef } from 'react';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_FILES = 5;
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export default function EvidenceUploader({ files, onChange }) {
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const handleFileSelect = (e) => {
    setError('');
    const selected = Array.from(e.target.files);

    if (files.length + selected.length > MAX_FILES) {
      setError(`You can attach a maximum of ${MAX_FILES} files.`);
      return;
    }

    for (const file of selected) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError('Only JPG, PNG, WEBP, and PDF files are allowed.');
        return;
      }
      if (file.size > MAX_SIZE) {
        setError(`"${file.name}" is too large. Max size is 10MB.`);
        return;
      }
    }

    onChange([...files, ...selected]);
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeFile = (index) => {
    onChange(files.filter((_, i) => i !== index));
  };

  return (
    <div>
      <label className="block text-sm font-medium mb-1">Evidence (optional)</label>
      <p className="text-xs text-slate-500 mb-2">
        Screenshots of chats, payment receipts, or listings. JPG, PNG, WEBP, or PDF — max 10MB each.
      </p>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.webp,.pdf"
        onChange={handleFileSelect}
        className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-brand/10 file:px-4 file:py-2 file:text-brand file:font-medium hover:file:bg-brand/20"
      />

      {error && <p className="text-red-600 text-sm mt-1">{error}</p>}

      {files.length > 0 && (
        <ul className="mt-3 space-y-1">
          {files.map((file, i) => (
            <li
              key={`${file.name}-${i}`}
              className="flex items-center justify-between text-sm bg-slate-50 rounded-lg px-3 py-2"
            >
              <span className="truncate">{file.name}</span>
              <button
                type="button"
                onClick={() => removeFile(i)}
                className="text-red-500 hover:underline ml-2 shrink-0"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}