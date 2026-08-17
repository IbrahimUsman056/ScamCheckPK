import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IDENTIFIER_TYPES } from '../constants/identifierTypes';

export default function SearchBar() {
  const [type, setType] = useState('phone');
  const [value, setValue] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!value.trim()) return;
    navigate(`/search?type=${type}&value=${encodeURIComponent(value.trim())}`);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 w-full max-w-2xl mx-auto">
      <select
        value={type}
        onChange={(e) => setType(e.target.value)}
        className="rounded-lg border px-3 py-3 text-sm bg-white sm:w-48"
      >
        {IDENTIFIER_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>

      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Enter phone number, account, website, or email"
        className="flex-1 rounded-lg border px-4 py-3 text-sm"
      />

      <button
        type="submit"
        className="rounded-lg bg-brand text-white px-6 py-3 font-semibold hover:bg-brand-dark transition-colors"
      >
        Check Now
      </button>
    </form>
  );
}