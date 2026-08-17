import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getSecurityEvents, getAbuseEvents, reviewAbuseEvent } from '../../services/security.service';

const SEVERITY_STYLES = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-orange-100 text-orange-700',
  high: 'bg-red-100 text-red-700',
};

function SecurityEventsList() {
  const { data, isLoading } = useQuery({
    queryKey: ['securityEvents'],
    queryFn: getSecurityEvents,
  });

  const events = data?.data.events || [];

  return (
    <div className="rounded-lg border bg-white">
      <div className="px-4 py-3 border-b">
        <p className="text-sm font-semibold">Security Events</p>
        <p className="text-xs text-slate-500">Failed logins, lockouts, rate limit violations</p>
      </div>

      {isLoading && <p className="p-4 text-slate-500 text-sm">Loading...</p>}
      {!isLoading && events.length === 0 && (
        <p className="p-4 text-slate-500 text-sm">No security events recorded.</p>
      )}

      <div className="divide-y max-h-96 overflow-y-auto">
        {events.map((e) => (
          <div key={e._id} className="px-4 py-3 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium capitalize">{e.type.replace(/_/g, ' ')}</p>
              <p className="text-xs text-slate-500 mt-0.5">{e.details}</p>
              <p className="text-xs text-slate-400 mt-1">
                {e.ip && `IP: ${e.ip} · `}
                {new Date(e.createdAt).toLocaleString()}
              </p>
            </div>
            <span className={`text-xs rounded-full px-2 py-0.5 shrink-0 ${SEVERITY_STYLES[e.severity] || SEVERITY_STYLES.low}`}>
              {e.severity}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AbuseEventsList() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['abuseEvents'],
    queryFn: getAbuseEvents,
  });

  const events = data?.data.events || [];

  const handleReview = async (id) => {
    await reviewAbuseEvent(id);
    await queryClient.invalidateQueries({ queryKey: ['abuseEvents'] });
  };

  return (
    <div className="rounded-lg border bg-white">
      <div className="px-4 py-3 border-b">
        <p className="text-sm font-semibold">Abuse Detection Alerts</p>
        <p className="text-xs text-slate-500">Mass reporting, scraping patterns</p>
      </div>

      {isLoading && <p className="p-4 text-slate-500 text-sm">Loading...</p>}
      {!isLoading && events.length === 0 && (
        <p className="p-4 text-slate-500 text-sm">No abuse events flagged.</p>
      )}

      <div className="divide-y max-h-96 overflow-y-auto">
        {events.map((e) => (
          <div key={e._id} className="px-4 py-3 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium capitalize">{e.type.replace(/_/g, ' ')}</p>
              <p className="text-xs text-slate-500 mt-0.5">{e.details}</p>
              <p className="text-xs text-slate-400 mt-1">{new Date(e.createdAt).toLocaleString()}</p>
            </div>
            {e.reviewed ? (
              <span className="text-xs rounded-full bg-green-100 text-green-700 px-2 py-0.5 shrink-0">
                Reviewed
              </span>
            ) : (
              <button
                onClick={() => handleReview(e._id)}
                className="text-xs text-brand hover:underline shrink-0"
              >
                Mark Reviewed
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminSecurityPage() {
  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Security Center</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SecurityEventsList />
        <AbuseEventsList />
      </div>
    </div>
  );
}