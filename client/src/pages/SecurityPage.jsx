import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { changePassword } from '../services/auth.service';

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/(?=.*[A-Za-z])(?=.*\d)/, 'Must contain a letter and a number'),
});

export default function SecurityPage() {
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(changePasswordSchema) });

  const onSubmit = async (formData) => {
    setServerError('');
    setSuccessMsg('');
    try {
      await changePassword(formData);
      setSuccessMsg('Password changed successfully. You will need to log in again next time.');
      reset();
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to change password.');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Security</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
        <h2 className="font-semibold text-sm text-slate-700">Change Password</h2>
        <div>
          <label className="block text-sm font-medium mb-1">Current Password</label>
          <input
            type="password"
            {...register('currentPassword')}
            className="w-full rounded-lg border px-3 py-2"
          />
          {errors.currentPassword && (
            <p className="text-red-600 text-sm mt-1">{errors.currentPassword.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">New Password</label>
          <input
            type="password"
            {...register('newPassword')}
            className="w-full rounded-lg border px-3 py-2"
          />
          {errors.newPassword && (
            <p className="text-red-600 text-sm mt-1">{errors.newPassword.message}</p>
          )}
        </div>
        {serverError && <p className="text-red-600 text-sm">{serverError}</p>}
        {successMsg && <p className="text-green-600 text-sm">{successMsg}</p>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-brand text-white px-5 py-2 font-medium disabled:opacity-50"
        >
          {isSubmitting ? 'Updating...' : 'Change Password'}
        </button>
      </form>
    </div>
  );
}