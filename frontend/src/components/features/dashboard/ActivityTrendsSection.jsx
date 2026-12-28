import { Loader2 } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const RANGE_OPTIONS = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
];

function MonochromeTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
      {label && <p className="font-semibold text-[#000000]">{label}</p>}
      <div className="mt-1 space-y-0.5">
        {payload.map((entry) => (
          <p key={entry.dataKey} className="flex items-center justify-between gap-4 text-neutral-700">
            <span>{entry.name}</span>
            <span className="font-mono font-semibold tabular-nums text-[#000000]">
              {entry.value}
            </span>
          </p>
        ))}
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, total, isEmpty, isLoading, children }) {
  return (
    <article className="min-w-0 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#000000]">{title}</h3>
          <p className="mt-0.5 text-xs text-neutral-500">{subtitle}</p>
        </div>
        <span className="font-mono text-xs font-semibold tabular-nums text-[#000000]">
          {isLoading ? '...' : total}
        </span>
      </div>

      {isLoading ? (
        <div className="mt-4 flex h-44 items-center justify-center text-xs text-neutral-500">
          <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin text-[#000000]" />
          Loading chart...
        </div>
      ) : isEmpty ? (
        <div className="mt-4 flex h-44 items-center justify-center rounded-lg border border-dashed border-[#E5E5E5] bg-[#FAFAFA] px-4 text-center text-xs text-neutral-500">
          No records in this date range.
        </div>
      ) : (
        <div className="mt-4 h-44 w-full min-w-0">{children}</div>
      )}
    </article>
  );
}

export default function ActivityTrendsSection({
  days,
  onDaysChange,
  activity,
  isLoading,
}) {
  const timeline = activity?.timeline || [];
  const totals = activity?.totals || {
    jobScans: 0,
    resumeAnalyses: 0,
    offerVerifications: 0,
    applications: 0,
  };
  const tickInterval = days === 7 ? 0 : days === 30 ? 4 : 14;

  return (
    <section aria-labelledby="activity-analytics-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="activity-analytics-heading"
            className="text-base font-semibold tracking-tight text-[#000000]"
          >
            Activity Analytics
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            Daily record counts
            {activity?.range?.timezone ? ` (${activity.range.timezone})` : ''}
          </p>
        </div>

        <div
          role="group"
          aria-label="Activity date range"
          className="inline-flex rounded-md border border-[#E5E5E5] bg-[#FFFFFF] p-0.5"
        >
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option.days}
              type="button"
              onClick={() => onDaysChange(option.days)}
              aria-pressed={days === option.days}
              className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                days === option.days
                  ? 'bg-[#000000] text-[#FFFFFF]'
                  : 'text-neutral-600 hover:text-[#000000]'
              }`}
            >
              Last {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ChartCard
          title="Daily Job Scans"
          subtitle="Preliminary job postings analyzed"
          total={totals.jobScans}
          isEmpty={totals.jobScans === 0}
          isLoading={isLoading}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={timeline} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#E5E5E5" strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                interval={tickInterval}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#737373', fontSize: 11 }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#737373', fontSize: 11 }}
              />
              <Tooltip content={<MonochromeTooltip />} cursor={{ fill: '#F5F5F5' }} />
              <Bar
                dataKey="jobScans"
                name="Job Scans"
                fill="#000000"
                radius={[2, 2, 0, 0]}
                maxBarSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Resume Analyses"
          subtitle="Reviews completed over time"
          total={totals.resumeAnalyses}
          isEmpty={totals.resumeAnalyses === 0}
          isLoading={isLoading}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeline} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#E5E5E5" strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                interval={tickInterval}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#737373', fontSize: 11 }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#737373', fontSize: 11 }}
              />
              <Tooltip content={<MonochromeTooltip />} />
              <Area
                type="monotone"
                dataKey="resumeAnalyses"
                name="Resumes"
                stroke="#000000"
                strokeWidth={2}
                fill="#E5E5E5"
                fillOpacity={0.6}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Offer Letter Verifications"
          subtitle="Documents checked per day"
          total={totals.offerVerifications}
          isEmpty={totals.offerVerifications === 0}
          isLoading={isLoading}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={timeline} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#E5E5E5" strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                interval={tickInterval}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#737373', fontSize: 11 }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#737373', fontSize: 11 }}
              />
              <Tooltip content={<MonochromeTooltip />} cursor={{ fill: '#F5F5F5' }} />
              <Bar
                dataKey="offerVerifications"
                name="Offer Letters"
                fill="#525252"
                radius={[2, 2, 0, 0]}
                maxBarSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Application Activity"
          subtitle="Applications logged by application date"
          total={totals.applications}
          isEmpty={totals.applications === 0}
          isLoading={isLoading}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={timeline} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#E5E5E5" strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                interval={tickInterval}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#737373', fontSize: 11 }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#737373', fontSize: 11 }}
              />
              <Tooltip content={<MonochromeTooltip />} cursor={{ fill: '#F5F5F5' }} />
              <Bar
                dataKey="applications"
                name="Applications"
                fill="#000000"
                radius={[2, 2, 0, 0]}
                maxBarSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </section>
  );
}
