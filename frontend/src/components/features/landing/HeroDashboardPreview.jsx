import { AlertTriangle, FileText, Shield } from 'lucide-react';
import { DEMO_DASHBOARD_DATA } from '../../../constants/landingData.js';

const badgeStyles = {
  solid: 'bg-[#000000] text-[#FFFFFF] border border-[#000000]',
  outlined: 'bg-[#FFFFFF] text-[#000000] border border-[#000000]',
  muted: 'bg-[#F5F5F5] text-neutral-700 border border-[#E5E5E5]',
};

export default function HeroDashboardPreview() {
  const { featuredScan, applicationStats, recentScans } = DEMO_DASHBOARD_DATA;

  return (
    <div
      className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      aria-label="JobShield AI demo dashboard preview"
    >
      {/* Window header */}
      <div className="flex items-center justify-between border-b border-[#E5E5E5] bg-[#F5F5F5] px-4 py-3 rounded-t-xl">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-[#000000] text-[#FFFFFF]">
            <Shield className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
          <span className="text-xs font-semibold tracking-tight text-[#000000]">
            JobShield Workspace
          </span>
        </div>

        <span className="rounded border border-[#E5E5E5] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-600">
          Demo Data
        </span>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        {/* Featured Risk Analysis Card */}
        <div className="rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-500">
                Job Risk Analysis
              </p>
              <h2 className="mt-1 text-sm font-semibold text-[#000000]">{featuredScan.role}</h2>
              <p className="text-xs text-neutral-500">{featuredScan.company}</p>
            </div>

            <span className="inline-flex items-center rounded border border-[#000000] bg-[#000000] px-2 py-0.5 font-mono text-[11px] font-medium text-[#FFFFFF]">
              {featuredScan.riskLabel}
            </span>
          </div>

          <div className="mt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-neutral-600">Sample Risk Score</span>
              <span className="font-mono text-lg font-semibold tracking-tight text-[#000000]">
                {featuredScan.riskScore}
                <span className="text-xs font-normal text-neutral-500"> / 100</span>
              </span>
            </div>

            <div
              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F5F5F5] border border-[#E5E5E5]"
              role="progressbar"
              aria-valuenow={featuredScan.riskScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Sample risk score"
            >
              <div
                className="h-full bg-[#000000]"
                style={{ width: `${featuredScan.riskScore}%` }}
              />
            </div>
          </div>

          <ul className="mt-4 space-y-2 border-t border-[#E5E5E5] pt-3">
            {featuredScan.signals.map((signal) => (
              <li key={signal} className="flex items-start gap-2 text-xs text-neutral-700">
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#000000]"
                  strokeWidth={1.75}
                />
                <span>{signal}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Sample Application Stats */}
        <div className="grid grid-cols-3 gap-2.5">
          {applicationStats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] px-3 py-2.5"
            >
              <p className="text-[11px] font-medium text-neutral-600">{stat.label}</p>
              <p className="mt-1 font-mono text-lg font-semibold tracking-tight text-[#000000]">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Recent Scans */}
        <div className="rounded-lg border border-[#E5E5E5] bg-[#FFFFFF]">
          <div className="flex items-center justify-between border-b border-[#E5E5E5] px-4 py-2.5">
            <span className="text-xs font-semibold text-[#000000]">Recent Scans</span>
            <span className="font-mono text-[10px] text-neutral-500">Sample list</span>
          </div>

          <ul className="divide-y divide-[#E5E5E5]">
            {recentScans.map((scan) => (
              <li
                key={scan.role}
                className="flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-[#F5F5F5]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText
                    className="h-3.5 w-3.5 shrink-0 text-neutral-500"
                    strokeWidth={1.75}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-[#000000]">{scan.role}</p>
                    <p className="text-[11px] text-neutral-500">{scan.type}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="hidden font-mono text-[11px] text-neutral-600 sm:inline">
                    {scan.score}/100
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[10px] font-medium ${badgeStyles[scan.tone]}`}
                  >
                    {scan.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-center font-mono text-[10px] text-neutral-500">
          Illustrative demo preview — not live scan output or user metrics.
        </p>
      </div>
    </div>
  );
}
