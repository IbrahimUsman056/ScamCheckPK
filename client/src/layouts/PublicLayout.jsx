import { Outlet, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function PublicLayout() {
  const { isAuthenticated, user, logout } = useAuth();
  const isModOrAdmin = user && ['moderator', 'admin'].includes(user.role);
  const isAdmin = user && user.role === 'admin';

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-brand">
            ScamCheck <span className="text-slate-500 font-medium">PK</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm font-medium text-slate-600">
            <Link to="/" className="hover:text-brand">Home</Link>
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="hover:text-brand">Dashboard</Link>
                {isModOrAdmin && (
                  <Link to="/moderator" className="hover:text-brand">Moderator</Link>
                )}
                {isAdmin && <Link to="/admin" className="hover:text-brand">Admin</Link>}
                <span className="text-slate-500">Hi, {user.fullName}</span>
                <button onClick={logout} className="hover:text-brand">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-brand">Login</Link>
                <Link to="/register" className="hover:text-brand">Register</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t bg-white py-6 text-center text-sm text-slate-500">
        &copy; {new Date().getFullYear()} ScamCheck PK — "Check Before You Pay."
      </footer>
    </div>
  );
}