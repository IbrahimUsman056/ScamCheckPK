import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getUsers, updateUserStatus, updateUserRole } from '../../services/admin.service';

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['adminUsers', search],
    queryFn: () => getUsers(search ? { search } : {}),
  });

  const users = data?.data.users || [];

  const handleStatusChange = async (id, status) => {
    await updateUserStatus(id, status);
    await queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
  };

  const handleRoleChange = async (id, role) => {
    await updateUserRole(id, role);
    await queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Users</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, username, email..."
          className="rounded-lg border px-3 py-1.5 text-sm w-64"
        />
      </div>

      {isLoading && <p className="text-slate-500">Loading...</p>}

      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Reputation</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="px-4 py-3">{u.fullName}</td>
                <td className="px-4 py-3">{u.username}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    className="rounded border px-2 py-1 text-xs"
                  >
                    <option value="user">User</option>
                    <option value="moderator">Moderator</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={u.status}
                    onChange={(e) => handleStatusChange(u.id, e.target.value)}
                    className="rounded border px-2 py-1 text-xs"
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                    <option value="banned">Banned</option>
                  </select>
                </td>
                <td className="px-4 py-3">{u.reputationScore}</td>
                <td className="px-4 py-3 text-slate-400 text-xs">
                  Joined {new Date(u.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}