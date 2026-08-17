import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getCategories } from '../services/category.service';
import { createReport } from '../services/report.service';
import { uploadEvidence } from '../services/evidence.service';
import { reportSchema } from '../validators/report.schema';
import { useAuth } from '../hooks/useAuth';
import { IDENTIFIER_TYPES } from '../constants/identifierTypes';
import EvidenceUploader from '../components/EvidenceUploader';
import ScamIndicatorHints from '../components/ScamIndicatorHints';

export default function ReportFormPage() {
  const [searchParams] = useSearchParams();
  const prefilledType = searchParams.get('type') || 'phone';
  const prefilledValue = searchParams.get('value') || '';

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [evidenceFiles, setEvidenceFiles] = useState([]);

  const [identifierType, setIdentifierType] = useState(prefilledType);
  const [identifierValue, setIdentifierValue] = useState(prefilledValue);

  const { data: categoriesRes, isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(reportSchema) });

  const descriptionValue = watch('description');

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-3">Login Required</h1>
        <p className="text-slate-600 mb-6">You need to be logged in to submit a report.</p>
        <Link to="/login" className="text-brand font-medium hover:underline">
          Go to Login
        </Link>
      </div>
    );
  }

  const onSubmit = async (formData) => {
    setServerError('');
    if (!identifierValue.trim()) {
      setServerError('Please enter the identifier you are reporting.');
      return;
    }

    try {
      const reportRes = await createReport({
        identifierType,
        identifierValue: identifierValue.trim(),
        ...formData,
      });

      const reportId = reportRes.data.report.id;

      if (evidenceFiles.length > 0) {
        try {
          await uploadEvidence(reportId, evidenceFiles);
        } catch (evidenceErr) {
          setServerError(
            `Report submitted, but evidence upload failed: ${
              evidenceErr.response?.data?.message || 'unknown error'
            }`
          );
        }
      }

      setSuccessMsg('Report submitted successfully. It will be reviewed by our moderation team.');
      setTimeout(() => navigate('/dashboard/reports'), 2000);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to submit report. Please try again.');
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-bold mb-2">Report a Scam</h1>
      <p className="text-slate-500 text-sm mb-6">
        Your identity is never shown publicly. Reports are reviewed by our moderation team before
        affecting any risk score.
      </p>

      {successMsg ? (
        <p className="text-green-600 text-sm">{successMsg}</p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Identifier Type</label>
              <select
                value={identifierType}
                onChange={(e) => setIdentifierType(e.target.value)}
                className="w-full rounded-lg border px-3 py-2"
              >
                {IDENTIFIER_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Identifier</label>
              <input
                value={identifierValue}
                onChange={(e) => setIdentifierValue(e.target.value)}
                placeholder="e.g. 03001234567"
                className="w-full rounded-lg border px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Scam Category</label>
            <select {...register('category')} className="w-full rounded-lg border px-3 py-2">
              <option value="">Select a category</option>
              {!categoriesLoading &&
                categoriesRes?.data.categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
            </select>
            {errors.category && (
              <p className="text-red-600 text-sm mt-1">{errors.category.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Amount Lost (PKR)</label>
              <input
                type="number"
                {...register('amountLost')}
                className="w-full rounded-lg border px-3 py-2"
                placeholder="0"
              />
              {errors.amountLost && (
                <p className="text-red-600 text-sm mt-1">{errors.amountLost.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date of Incident</label>
              <input
                type="date"
                {...register('incidentDate')}
                className="w-full rounded-lg border px-3 py-2"
              />
              {errors.incidentDate && (
                <p className="text-red-600 text-sm mt-1">{errors.incidentDate.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Platform (optional)</label>
            <input
              {...register('platform')}
              placeholder="e.g. Facebook Marketplace, OLX, Daraz"
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">City (optional)</label>
            <input {...register('city')} className="w-full rounded-lg border px-3 py-2" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Reference / Transaction ID (optional)</label>
            <input {...register('referenceId')} className="w-full rounded-lg border px-3 py-2" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What happened?</label>
            <textarea
              {...register('description')}
              rows={5}
              placeholder="Describe the scam in detail..."
              className="w-full rounded-lg border px-3 py-2"
            />
            {errors.description && (
              <p className="text-red-600 text-sm mt-1">{errors.description.message}</p>
            )}
            <div className="mt-2">
              <ScamIndicatorHints description={descriptionValue} />
            </div>
          </div>

          <EvidenceUploader files={evidenceFiles} onChange={setEvidenceFiles} />

          {serverError && <p className="text-red-600 text-sm">{serverError}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-brand text-white py-2.5 font-semibold disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>
      )}
    </div>
  );
}