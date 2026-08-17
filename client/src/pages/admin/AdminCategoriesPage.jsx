import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getAdminCategories, createCategory, updateCategory } from '../../services/admin.service';

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', severityWeight: 5 });
  const [error, setError] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: getAdminCategories,
  });

  const categories = data?.data.categories || [];

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createCategory({ ...form, severityWeight: Number(form.severityWeight) });
      setForm({ name: '', description: '', severityWeight: 5 });
      setShowForm(false);
      await queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create category.');
    }
  };

  const handleWeightChange = async (id, severityWeight) => {
    await updateCategory(id, { severityWeight: Number(severityWeight) });
    await queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
  };

  const handleToggleActive = async (id, active) => {
    await updateCategory(id, { active: !active });
    await queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Categories</h2>
        <button onClick={() => setShowForm(!showForm)} className="text-sm text-brand hover:underline">
          {showForm ? 'Cancel' : 'Add Category'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="rounded-lg border bg-white p-4 space-y-3 mb-6">
          <input
            placeholder="Category name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 text-sm"
            required
          />
          <input
            placeholder="Description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          <div>
            <label className="block text-xs text-slate-500 mb-1">Severity Weight (1-10)</label>
            <input
              type="number"
              min="1"
              max="10"
              value={form.severityWeight}
              onChange={(e) => setForm({ ...form, severityWeight: e.target.value })}
              className="w-24 rounded-lg border px-3 py-2 text-sm"
            />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" className="rounded-lg bg-brand text-white px-4 py-2 text-sm font-medium">
            Create Category
          </button>
        </form>
      )}

      {isLoading && <p className="text-slate-500">Loading...</p>}

      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Severity Weight</th>
              <th className="px-4 py-3">Active</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c._id} className="border-t">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-slate-500">{c.description || '—'}</td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    min="1"
                    max="10"
                    defaultValue={c.severityWeight}
                    onBlur={(e) => handleWeightChange(c._id, e.target.value)}
                    className="w-16 rounded border px-2 py-1"
                  />
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleToggleActive(c._id, c.active)}
                    className={`text-xs rounded-full px-2 py-1 ${
                      c.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {c.active ? 'Active' : 'Inactive'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}