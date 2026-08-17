import { useQuery } from '@tanstack/react-query';
import { getDashboardStats } from '../services/dashboard.service';

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}

export default function DashboardHomePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: getDashboardStats,
  });

  const stats = data?.data;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      {isLoading && <p className="text-slate-500">Loading...</p>}

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Reports Submitted" value={stats.totalReportsSubmitted} />
          <StatCard label="Verified" value={stats.reportsByStatus.verified} />
          <StatCard label="Pending" value={stats.reportsByStatus.pending} />
          <StatCard label="Rejected" value={stats.reportsByStatus.rejected} />
          <StatCard label="Reputation Score" value={stats.reputationScore} />
        </div>
      )}
    </div>
  );
}