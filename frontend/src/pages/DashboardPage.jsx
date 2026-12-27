import { Info } from 'lucide-react';
import AnalyticsSection from '../components/features/dashboard/AnalyticsSection.jsx';
import QuickActions from '../components/features/dashboard/QuickActions.jsx';
import RecentActivityTable from '../components/features/dashboard/RecentActivityTable.jsx';
import StatCard from '../components/features/dashboard/StatCard.jsx';
import { DEMO_OVERVIEW_STATS } from '../constants/dashboardData.js';
import { useAuth } from '../hooks/useAuth.js';

export default function DashboardPage() {
  const { user } = useAuth();
  const firstName = user?.name?.trim()?.split(/\s+/)[0] || 'there';

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#000000] sm:text-3xl">
            Welcome back, {firstName}
          </h2>
          <p className="mt-1.5 text-sm text-neutral-600">
            Review job postings, check documents, and keep track of your applications from one
            place.
          </p>
        </div>
      </section>

      {/* Transparent demo data notice */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3 text-xs leading-relaxed text-neutral-600"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" strokeWidth={1.75} />
        <p>
          <span className="font-semibold text-[#000000]">Demo preview data:</span> Metrics, charts,
          and scan history below are placeholder sample figures until live backend analysis modules
          are connected. Your account profile and session are authenticated.
        </p>
      </div>

      {/* Overview Stats */}
      <section aria-label="Overview statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {DEMO_OVERVIEW_STATS.map((stat) => (
          <StatCard
            key={stat.id}
            label={stat.label}
            value={stat.value}
            detail={stat.detail}
            icon={stat.icon}
          />
        ))}
      </section>

      {/* Quick Actions */}
      <QuickActions />

      {/* Analytics Charts */}
      <AnalyticsSection />

      {/* Recent Scan History */}
      <RecentActivityTable />
    </div>
  );
}
