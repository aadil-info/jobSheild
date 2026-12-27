import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DEMO_RISK_DISTRIBUTION,
  DEMO_SCAN_ACTIVITY,
} from '../../../constants/dashboardData.js';

function MonochromeTooltip({ active, payload, label }) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className="rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
      {label && <p className="font-semibold text-[#000000]">{label}</p>}
      <div className={label ? 'mt-1 space-y-0.5' : 'space-y-0.5'}>
        {payload.map((entry) => (
          <p key={entry.name} className="flex items-center justify-between gap-4 text-neutral-700">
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

export default function AnalyticsSection() {
  const totalSample = DEMO_RISK_DISTRIBUTION.reduce((sum, item) => sum + item.value, 0);

  return (
    <section aria-labelledby="analytics-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="analytics-heading"
          className="text-base font-semibold tracking-tight text-[#000000]"
        >
          Analytics
        </h2>
        <span className="rounded border border-[#E5E5E5] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-600">
          Demo Data
        </span>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        {/* Scan Activity Bar Chart */}
        <article className="min-w-0 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#000000]">Job Scan Activity</h3>
              <p className="mt-0.5 text-xs text-neutral-500">
                Sample weekly scans across safe and risky postings
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-neutral-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#000000]" aria-hidden="true" />
                Safe
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-xs border border-[#D4D4D4] bg-[#D4D4D4]"
                  aria-hidden="true"
                />
                Risky
              </span>
            </div>
          </div>

          <div className="mt-5 h-60 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={DEMO_SCAN_ACTIVITY}
                margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
              >
                <CartesianGrid vertical={false} stroke="#E5E5E5" strokeDasharray="3 3" />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#737373', fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#737373', fontSize: 12 }}
                />
                <Tooltip content={<MonochromeTooltip />} cursor={{ fill: '#F5F5F5' }} />
                <Bar dataKey="safe" name="Safe" fill="#000000" radius={[3, 3, 0, 0]} maxBarSize={24} />
                <Bar
                  dataKey="risky"
                  name="Risky"
                  fill="#D4D4D4"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Safe vs Risky Distribution */}
        <article className="min-w-0 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 lg:col-span-5">
          <div>
            <h3 className="text-sm font-semibold text-[#000000]">Safe vs Risky Distribution</h3>
            <p className="mt-0.5 text-xs text-neutral-500">
              Sample breakdown of {totalSample} scanned jobs
            </p>
          </div>

          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
            <div className="h-48 w-full max-w-[200px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={DEMO_RISK_DISTRIBUTION}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={2}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {DEMO_RISK_DISTRIBUTION.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<MonochromeTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <ul className="w-full space-y-2.5">
              {DEMO_RISK_DISTRIBUTION.map((item) => {
                const pct = Math.round((item.value / totalSample) * 100);
                return (
                  <li
                    key={item.name}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] px-3 py-2 text-xs"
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
        </article>
      </div>
    </section>
  );
}
