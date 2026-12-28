import { AlertCircle, FolderKanban, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import AnalyticsSection from '../components/features/dashboard/AnalyticsSection.jsx';
import QuickActions from '../components/features/dashboard/QuickActions.jsx';
import RecentActivityTable from '../components/features/dashboard/RecentActivityTable.jsx';
import StatCard from '../components/features/dashboard/StatCard.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getApiErrorMessage } from '../services/apiClient.js';
import { getMyJobScansRequest } from '../services/jobScanService.js';

export default function DashboardPage() {
  const { user } = useAuth();
  const firstName = user?.name?.trim()?.split(/\s+/)[0] || 'there';

  const [scans, setScans] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchScans() {
      setIsLoading(true);
      setLoadError('');
      try {
        const result = await getMyJobScansRequest({ limit: 50 });
        if (active) {
          setScans(result?.data?.scans || []);
          setStats(
            result?.data?.stats || {
              totalScans: 0,
              safeCount: 0,
              mediumCount: 0,
              riskyCount: 0,
            },
          );
        }
      } catch (error) {
        if (active) {
          setLoadError(getApiErrorMessage(error, 'Unable to load scan statistics.'));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    fetchScans();
    return () => {
      active = false;
    };
  }, []);

  const displayCount = (value) => (isLoading ? '...' : loadError ? '—' : String(value ?? 0));

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <section>
        <h2 className="text-2xl font-semibold tracking-tight text-[#000000] sm:text-3xl">
          Welcome back, {firstName}
        </h2>
        <p className="mt-1.5 text-sm text-neutral-600">
          Review job postings, check documents, and keep track of your applications from one place.
        </p>
      </section>

      {loadError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-[#000000] bg-[#F5F5F5] px-4 py-3 text-xs leading-relaxed text-[#000000]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{loadError}</span>
        </div>
      )}

      {/* Overview Stats */}
      <section aria-label="Overview statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Job Scans"
          value={displayCount(stats?.totalScans)}
          detail="Saved in your account"
          icon={ShieldCheck}
        />
        <StatCard
          label="Safe Jobs"
          value={displayCount(stats?.safeCount)}
          detail="Low risk assessments"
          icon={ShieldCheck}
        />
        <StatCard
          label="Risky Jobs"
          value={displayCount(stats?.riskyCount)}
          detail="High risk assessments"
          icon={ShieldAlert}
        />
        <StatCard
          label="Applications Tracked"
          value="—"
          detail="Tracker module pending"
          icon={FolderKanban}
          badge="Soon"
        />
      </section>

      {/* Quick Actions */}
      <QuickActions />

      {/* Analytics Charts */}
      <AnalyticsSection scans={scans} stats={stats} />

      {/* Recent Scan History */}
      <RecentActivityTable scans={scans} isLoading={isLoading} error={loadError} />
    </div>
  );
}
