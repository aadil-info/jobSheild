import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { APPLICATION_STATUSES } from '../../../constants/applicationConstants.js';

function PipelineTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
      <p className="font-semibold text-[#000000]">{label}</p>
      <p className="mt-0.5 font-mono text-neutral-700">{payload[0].value} applications</p>
    </div>
  );
}

export default function ApplicationAnalyticsSection({ appData, isLoading }) {
  const counts =
    appData?.counts ||
    Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0]));
  const pipeline =
    appData?.pipeline ||
    APPLICATION_STATUSES.map((status) => ({ status, count: counts[status] || 0 }));
  const total = appData?.total ?? 0;
  const conversions = appData?.conversions || {};

  return (
    <section aria-labelledby="app-analytics-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="app-analytics-heading"
            className="text-base font-semibold tracking-tight text-[#000000]"
          >
            Application Analytics
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            Status pipeline and conversion insights from tracked records
          </p>
        </div>

        <Link
          to="/dashboard/applications"
          className="text-xs font-medium text-[#000000] underline-offset-4 hover:underline"
        >
          Manage tracker
        </Link>
      </div>

      {/* All 6 status cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {APPLICATION_STATUSES.map((status) => (
          <div
            key={status}
            className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3.5"
          >
            <p className="text-xs font-medium text-neutral-600">{status}</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#000000]">
              {isLoading ? '...' : counts[status] ?? 0}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Pipeline Chart */}
        <article className="min-w-0 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 lg:col-span-8">
          <h3 className="text-sm font-semibold text-[#000000]">Application Pipeline</h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            Distribution across all {total} tracked applications
          </p>

          {total === 0 ? (
            <div className="mt-4 flex h-52 items-center justify-center rounded-lg border border-dashed border-[#E5E5E5] bg-[#FAFAFA] px-4 text-center text-xs text-neutral-500">
              No tracked applications yet. Add applications to visualize your pipeline.
            </div>
          ) : (
            <div className="mt-4 h-56 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={pipeline}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 16, bottom: 0 }}
                >
                  <CartesianGrid horizontal={false} stroke="#E5E5E5" strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#737373', fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="status"
                    width={84}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#000000', fontSize: 12 }}
                  />
                  <Tooltip content={<PipelineTooltip />} cursor={{ fill: '#F5F5F5' }} />
                  <Bar
                    dataKey="count"
                    name="Applications"
                    fill="#000000"
                    radius={[0, 3, 3, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>

        {/* Conversion Insights */}
        <article className="flex flex-col justify-between gap-3 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 lg:col-span-4">
          <div>
            <h3 className="text-sm font-semibold text-[#000000]">Conversion Insights</h3>
            <p className="mt-0.5 text-xs text-neutral-500">
              Calculated only when supporting records exist
            </p>
          </div>

          <div className="space-y-3">
            <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-4">
              <p className="text-xs font-medium text-neutral-600">Applied → Interview</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#000000]">
                {conversions.appliedToInterviewRate != null
                  ? `${conversions.appliedToInterviewRate}%`
                  : '—'}
              </p>
              <p className="mt-1 text-[11px] text-neutral-500">
                {conversions.submittedCount > 0
                  ? `${conversions.reachedInterviewCount} of ${conversions.submittedCount} submitted roles`
                  : 'Insufficient submitted applications'}
              </p>
            </div>

            <div className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-4">
              <p className="text-xs font-medium text-neutral-600">Interview → Offer</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#000000]">
                {conversions.interviewToOfferRate != null
                  ? `${conversions.interviewToOfferRate}%`
                  : '—'}
              </p>
              <p className="mt-1 text-[11px] text-neutral-500">
                {conversions.reachedInterviewCount > 0
                  ? `${conversions.offerCount} of ${conversions.reachedInterviewCount} interview-stage roles`
                  : 'Insufficient interview records'}
              </p>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
