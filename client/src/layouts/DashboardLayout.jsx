import { Outlet, NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', end: true },
  { to: '/dashboard/reports', label: 'My Reports' },
  { to: '/dashboard/saved', label: 'Saved Searches' },
  { to: '/dashboard/history', label: 'Search History' },
  { to: '/dashboard/notifications', label: 'Notifications' },
  { to: '/dashboard/disputes', label: 'Disputes' },
  { to: '/dashboard/profile', label: 'Profile' },
  { to: '/dashboard/security', label: 'Security' },
];

export default function DashboardLayout() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 flex flex-col md:flex-row gap-8">
      <aside className="md:w-56 shrink-0">
        <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-brand text-white' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
  );
}