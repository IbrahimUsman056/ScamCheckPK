import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import HCaptcha from '@hcaptcha/react-hcaptcha';
import { loginSchema } from '../validators/auth.schema';
import { useAuth } from '../hooks/useAuth';

const SITE_KEY = import.meta.env.VITE_HCAPTCHA_SITE_KEY;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [captchaToken, setCaptchaToken] = useState(null);
  const captchaRef = useRef(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data) => {
    setServerError('');

    if (SITE_KEY && !captchaToken) {
      setServerError('Please complete the CAPTCHA.');
      return;
    }

    try {
      await login({ ...data, captchaToken });
      navigate('/');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Login failed. Please try again.');
      captchaRef.current?.resetCaptcha();
      setCaptchaToken(null);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <h1 className="text-2xl font-bold mb-6">Login</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Email or Username</label>
          <input
            {...register('identifier')}
            className="w-full rounded-lg border px-3 py-2"
            placeholder="you@example.com"
          />
          {errors.identifier && (
            <p className="text-red-600 text-sm mt-1">{errors.identifier.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Password</label>
          <input
            type="password"
            {...register('password')}
            className="w-full rounded-lg border px-3 py-2"
            placeholder="••••••••"
          />
          {errors.password && (
            <p className="text-red-600 text-sm mt-1">{errors.password.message}</p>
          )}
        </div>

        {SITE_KEY && (
          <HCaptcha
            ref={captchaRef}
            sitekey={SITE_KEY}
            onVerify={(token) => setCaptchaToken(token)}
            onExpire={() => setCaptchaToken(null)}
          />
        )}

        {serverError && <p className="text-red-600 text-sm">{serverError}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-brand text-white py-2 font-medium disabled:opacity-50"
        >
          {isSubmitting ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <div className="mt-4 flex justify-between text-sm">
        <Link to="/forgot-password" className="text-brand hover:underline">
          Forgot password?
        </Link>
        <Link to="/register" className="text-brand hover:underline">
          Create an account
        </Link>
      </div>
    </div>
  );
}