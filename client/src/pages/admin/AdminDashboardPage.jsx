import { useQuery } from '@tanstack/react-query';
import { getAnalytics } from '../../services/admin.service';

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['adminAnalytics'],
    queryFn: getAnalytics,
  });

  const stats = data?.data;

  if (isLoading) return <p className="text-slate-500">Loading...</p>;
  if (!stats) return null;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={stats.totalUsers} />
        <StatCard label="Active Users" value={stats.activeUsers} />
        <StatCard label="Total Reports" value={stats.totalReports} />
        <StatCard label="Verification Rate" value={`${stats.verificationRate}%`} />
        <StatCard label="Pending Reports" value={stats.reportsByStatus.pending} />
        <StatCard label="Verified Reports" value={stats.reportsByStatus.verified} />
        <StatCard label="High-Risk Identifiers" value={stats.highRiskIdentifierCount} />
        <StatCard label="Blocked Identifiers" value={stats.blockedIdentifierCount} />
      </div>

      <div className="rounded-lg border bg-white p-4">
        <p className="text-sm text-slate-500 mb-1">Total Reported Loss</p>
        <p className="text-3xl font-bold text-red-600">
          Rs. {stats.totalReportedLoss.toLocaleString()}
        </p>
      </div>

      <div className="rounded-lg border bg-white p-4">
        <p className="text-sm font-semibold mb-3">Reports by Category</p>
        <div className="space-y-2">
          {stats.reportsByCategory.map((c, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <span className="text-slate-600">{c.name || 'Uncategorized'}</span>
              <span className="font-medium">{c.count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border bg-white p-4">
        <p className="text-sm font-semibold mb-3">Reports by Status</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
          {Object.entries(stats.reportsByStatus).map(([status, count]) => (
            <div key={status} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2">
              <span className="capitalize text-slate-600">{status.replace('_', ' ')}</span>
              <span className="font-semibold">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}