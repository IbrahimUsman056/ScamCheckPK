import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getMe, updateMe } from '../services/user.service';

export default function ProfilePage() {
  const { data, isLoading } = useQuery({ queryKey: ['me'], queryFn: getMe });
  const [form, setForm] = useState({ fullName: '', phone: '' });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (data?.data.user) {
      setForm({ fullName: data.data.user.fullName, phone: data.data.user.phone });
    }
  }, [data]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaved(false);
    await updateMe(form);
    setSaved(true);
  };

  if (isLoading) return <p className="text-slate-500">Loading...</p>;

  const user = data?.data.user;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Profile</h1>

      <div className="rounded-lg border bg-white p-4 mb-6 text-sm space-y-1">
        <p><span className="text-slate-500">Username:</span> {user.username}</p>
        <p><span className="text-slate-500">Email:</span> {user.email}</p>
        <p><span className="text-slate-500">Email verified:</span> {user.emailVerified ? 'Yes' : 'No'}</p>
        <p><span className="text-slate-500">Reputation Score:</span> {user.reputationScore}</p>
        <p><span className="text-slate-500">Member since:</span> {new Date(user.createdAt).toLocaleDateString()}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <div>
          <label className="block text-sm font-medium mb-1">Full Name</label>
          <input
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Phone</label>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>
        {saved && <p className="text-green-600 text-sm">Profile updated.</p>}
        <button type="submit" className="rounded-lg bg-brand text-white px-5 py-2 font-medium">
          Save Changes
        </button>
      </form>
    </div>
  );
}