import { AlertTriangle, ArrowUpRight, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

function RiskTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  return (
    <div className="rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
      <p className="font-semibold text-[#000000]">{entry.name}</p>
      <p className="mt-0.5 font-mono text-neutral-700">{entry.value} scans</p>
    </div>
  );
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function JobRiskAnalyticsSection({ riskData, isLoading }) {
  const totalScans = riskData?.totalScans ?? 0;
  const dist = riskData?.distribution || { Low: 0, Medium: 0, High: 0 };
  const recentHighRisk = riskData?.recentHighRisk || [];

  const slices = [
    { name: 'Low Risk', value: dist.Low, color: '#000000' },
    { name: 'Medium Risk', value: dist.Medium, color: '#A3A3A3' },
    { name: 'High Risk', value: dist.High, color: '#E5E5E5' },
  ];

  return (
    <section aria-labelledby="job-risk-analytics-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="job-risk-analytics-heading"
            className="text-base font-semibold tracking-tight text-[#000000]"
          >
            Job Risk Analytics
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            Preliminary AI risk estimates across your saved job scans
          </p>
        </div>

        <span className="rounded border border-[#E5E5E5] bg-[#FFFFFF] px-2.5 py-1 font-mono text-[11px] text-neutral-600">
          Avg score:{' '}
          <strong className="text-[#000000]">
            {isLoading
              ? '...'
              : riskData?.averageRiskScore != null
                ? `${riskData.averageRiskScore}/100`
                : 'N/A'}
          </strong>
        </span>
      </div>

      {/* Low / Medium / High cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Low-Risk Jobs', value: dist.Low },
          { label: 'Medium-Risk Jobs', value: dist.Medium },
          { label: 'High-Risk Jobs', value: dist.High },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3.5"
          >
            <p className="text-xs font-medium text-neutral-600">{item.label}</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#000000]">
              {isLoading ? '...' : item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Risk Donut */}
        <article className="min-w-0 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 lg:col-span-5">
          <h3 className="text-sm font-semibold text-[#000000]">Risk Distribution</h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            {totalScans} {totalScans === 1 ? 'scan' : 'scans'} total
          </p>

          {totalScans === 0 ? (
            <div className="mt-4 flex h-48 items-center justify-center rounded-lg border border-dashed border-[#E5E5E5] bg-[#FAFAFA] px-4 text-center text-xs text-neutral-500">
              No job scans recorded yet.
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
              <div className="h-44 w-full max-w-[180px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={slices.filter((item) => item.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={2}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    >
                      {slices
                        .filter((item) => item.value > 0)
                        .map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip content={<RiskTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <ul className="w-full space-y-2">
                {slices.map((item) => {
                  const pct = totalScans > 0 ? Math.round((item.value / totalScans) * 100) : 0;
                  return (
                    <li
                      key={item.name}
                      className="flex items-center justify-between gap-2 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-3 py-2 text-xs"
                    >
                      <span className="flex items-center gap-2 font-medium text-[#000000]">
                        <span
                          className="h-2.5 w-2.5 rounded-xs border border-[#D4D4D4]"
                          style={{ backgroundColor: item.color }}
                          aria-hidden="true"
                        />
                        {item.name}
                      </span>
                      <span className="font-mono tabular-nums text-neutral-600">
                        <strong className="text-[#000000]">{item.value}</strong> ({pct}%)
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </article>

        {/* Recent High-Risk Scan Records */}
        <article className="min-w-0 overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-3.5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#000000]">
              <AlertTriangle className="h-4 w-4" strokeWidth={1.75} />
              Recent High-Risk Scans
            </h3>
            <Link
              to="/dashboard/job-detector"
              className="text-xs font-medium text-[#000000] underline-offset-4 hover:underline"
            >
              Open detector
            </Link>
          </div>

          {recentHighRisk.length === 0 ? (
            <div className="flex h-48 items-center justify-center px-6 text-center text-xs text-neutral-500">
              No high-risk job scans flagged in your account.
            </div>
          ) : (
            <ul className="divide-y divide-[#E5E5E5]">
              {recentHighRisk.map((scan) => (
                <li
                  key={scan.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-[#FAFAFA]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#000000]">{scan.jobTitle}</p>
                    <p className="text-xs text-neutral-500">
                      {scan.companyName} · {formatDate(scan.createdAt)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="rounded bg-[#000000] px-2 py-0.5 font-mono text-[11px] font-medium text-[#FFFFFF]">
                      {scan.riskScore}/100
                    </span>
                    <Link
                      to={`/dashboard/job-detector?scan=${scan.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#000000] hover:underline"
                    >
                      View
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2.5 text-[11px] leading-relaxed text-neutral-600">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#000000]" strokeWidth={1.75} />
        <span>
          {riskData?.disclaimer ||
            'Risk levels and scores reflect preliminary AI estimates, not confirmed fraud determinations.'}
        </span>
      </div>
    </section>
  );
}
