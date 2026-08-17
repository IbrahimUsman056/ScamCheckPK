import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-3xl font-bold mb-2">404</h1>
      <p className="text-slate-500 mb-6">Page not found.</p>
      <Link to="/" className="text-brand font-medium hover:underline">Back to home</Link>
    </div>
  );
}