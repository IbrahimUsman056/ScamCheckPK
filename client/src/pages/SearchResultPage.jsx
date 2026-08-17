import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { searchIdentifier } from '../services/search.service';
import RiskBadge from '../components/RiskBadge';
import RiskFactorsBreakdown from '../components/RiskFactorsBreakdown';
import SearchBar from '../components/SearchBar';
import SaveIdentifierButton from '../components/SaveIdentifierButton';

export default function SearchResultPage() {
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type');
  const value = searchParams.get('value');

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['search', type, value],
    queryFn: () => searchIdentifier(type, value),
    enabled: !!type && !!value,
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="mb-8">
        <SearchBar />
      </div>

      {isLoading && <p className="text-center text-slate-500">Searching...</p>}

      {isError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 text-sm">
          {error.response?.data?.message || 'Something went wrong. Please try again.'}
        </div>
      )}

      {data && (
        <div className="rounded-xl border bg-white p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-sm text-slate-500">Identifier</p>
              <p className="text-lg font-mono font-semibold">{data.data.maskedIdentifier}</p>
            </div>
            <RiskBadge level={data.data.riskLevel} score={data.data.riskScore} />
          </div>

          {data.data.blocklisted && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              This identifier has been blocked by the platform due to verified reports/policy
              violation.
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm border-t pt-4">
            <div>
              <p className="text-slate-500">Total Reports</p>
              <p className="font-semibold">{data.data.reportCount}</p>
            </div>
            <div>
              <p className="text-slate-500">Verified Reports</p>
              <p className="font-semibold">{data.data.verifiedReportCount}</p>
            </div>
          </div>

          <p className="text-sm text-slate-600 border-t pt-4">{data.data.message}</p>

          <RiskFactorsBreakdown factors={data.data.riskFactors} />

          <div className="border-t pt-4 flex items-center justify-between flex-wrap gap-3">
            <Link
              to={`/report?type=${type}&value=${encodeURIComponent(value)}`}
              className="inline-block rounded-lg bg-brand text-white px-5 py-2.5 text-sm font-semibold hover:bg-brand-dark transition-colors"
            >
              Report This Identifier
            </Link>
            <SaveIdentifierButton type={type} value={value} />
          </div>
        </div>
      )}
    </div>
  );
}