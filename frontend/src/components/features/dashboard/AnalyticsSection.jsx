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

function buildWeeklyActivity(scans) {
  const days = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({
      key,
      day: d.toLocaleDateString(undefined, { weekday: 'short' }),
      low: 0,
      risky: 0,
    });
  }

  const byKey = new Map(days.map((entry) => [entry.key, entry]));

  for (const scan of scans) {
    if (!scan?.createdAt) continue;
    const key = new Date(scan.createdAt).toISOString().slice(0, 10);
    const bucket = byKey.get(key);
    if (!bucket) continue;
    if (scan.riskLevel === 'Low') bucket.low += 1;
    if (scan.riskLevel === 'High') bucket.risky += 1;
  }

  return days;
}

export default function AnalyticsSection({ scans = [], stats = null }) {
  const safeCount = stats?.safeCount ?? 0;
  const mediumCount = stats?.mediumCount ?? 0;
  const riskyCount = stats?.riskyCount ?? 0;
  const totalScans = stats?.totalScans ?? 0;

  const distribution = [
    { name: 'Low Risk', value: safeCount, color: '#000000' },
    { name: 'Medium Risk', value: mediumCount, color: '#A3A3A3' },
    { name: 'High Risk', value: riskyCount, color: '#E5E5E5' },
  ];

  const weeklyActivity = buildWeeklyActivity(scans);

  return (
    <section aria-labelledby="analytics-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="analytics-heading"
          className="text-base font-semibold tracking-tight text-[#000000]"
        >
          Analytics
        </h2>
        <span className="font-mono text-[11px] text-neutral-500">
          Based on your saved job scans
        </span>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        {/* Scan Activity Bar Chart */}
        <article className="min-w-0 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#000000]">Job Scan Activity</h3>
              <p className="mt-0.5 text-xs text-neutral-500">
                Last 7 days (Low vs. High risk scans)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-neutral-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#000000]" aria-hidden="true" />
                Low
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#D4D4D4]" aria-hidden="true" />
                High
              </span>
            </div>
          </div>

          {totalScans === 0 ? (
            <div className="mt-5 flex h-56 items-center justify-center rounded-lg border border-dashed border-[#E5E5E5] bg-[#FAFAFA] px-4 text-center text-xs text-neutral-500">
              No scan activity yet. Analyze your first job posting to populate this chart.
            </div>
          ) : (
            <div className="mt-5 h-60 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={weeklyActivity}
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
                  <Bar
                    dataKey="low"
                    name="Low Risk"
                    fill="#000000"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={24}
                  />
                  <Bar
                    dataKey="risky"
                    name="High Risk"
                    fill="#D4D4D4"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>

        {/* Risk Distribution */}
        <article className="min-w-0 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 lg:col-span-5">
          <div>
            <h3 className="text-sm font-semibold text-[#000000]">Risk Level Distribution</h3>
            <p className="mt-0.5 text-xs text-neutral-500">
              {totalScans} {totalScans === 1 ? 'saved scan' : 'saved scans'} in your account
            </p>
          </div>

          {totalScans === 0 ? (
            <div className="mt-5 flex h-56 items-center justify-center rounded-lg border border-dashed border-[#E5E5E5] bg-[#FAFAFA] px-4 text-center text-xs text-neutral-500">
              Distribution will appear once you complete a job scan.
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
              <div className="h-48 w-full max-w-[200px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distribution.filter((item) => item.value > 0)}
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
                      {distribution
                        .filter((item) => item.value > 0)
                        .map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip content={<MonochromeTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <ul className="w-full space-y-2.5">
                {distribution.map((item) => {
                  const pct = totalScans > 0 ? Math.round((item.value / totalScans) * 100) : 0;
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
          )}
        </article>
      </div>
    </section>
  );
}
