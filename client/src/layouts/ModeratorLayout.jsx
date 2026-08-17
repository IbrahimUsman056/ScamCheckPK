import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Navigate } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/moderator', label: 'Queue', end: true },
  { to: '/moderator/disputes', label: 'Disputes' },
];

export default function ModeratorLayout() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="text-center py-20 text-slate-500">Loading...</div>;
  if (!user || !['moderator', 'admin'].includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Moderator Panel</h1>
        <nav className="flex gap-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-brand text-white' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <Outlet />
    </div>
  );
}