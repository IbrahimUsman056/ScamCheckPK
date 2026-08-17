import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { verifyEmail } from '../services/auth.service';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState('verifying'); // verifying | success | error

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }
    verifyEmail(token)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      {status === 'verifying' && <p className="text-slate-500">Verifying your email...</p>}
      {status === 'success' && (
        <>
          <h1 className="text-2xl font-bold text-green-600 mb-2">Email Verified</h1>
          <p className="text-slate-600 mb-6">You can now log in to your account.</p>
          <Link to="/login" className="text-brand font-medium hover:underline">
            Go to Login
          </Link>
        </>
      )}
      {status === 'error' && (
        <>
          <h1 className="text-2xl font-bold text-red-600 mb-2">Verification Failed</h1>
          <p className="text-slate-600">This link is invalid or has expired.</p>
        </>
      )}
    </div>
  );
}