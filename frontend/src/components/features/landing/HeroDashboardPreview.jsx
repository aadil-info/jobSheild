import {
  AlertTriangle,
  FileCheck2,
  FileText,
  FolderKanban,
  LayoutGrid,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import { DEMO_DASHBOARD_DATA } from '../../../constants/landingData.js';

const sidebarItems = [
  { icon: LayoutGrid, label: 'Overview', active: true },
  { icon: ShieldAlert, label: 'Job Check', active: false },
  { icon: FileText, label: 'Resumes', active: false },
  { icon: FileCheck2, label: 'Offers', active: false },
  { icon: FolderKanban, label: 'Tracker', active: false },
];

const badgeStyles = {
  solid: 'bg-[#000000] text-[#FFFFFF] border border-[#000000]',
  outlined: 'bg-[#FFFFFF] text-[#000000] border border-[#000000]',
  muted: 'bg-[#F5F5F5] text-neutral-700 border border-[#E5E5E5]',
};

export default function HeroDashboardPreview() {
  const { featuredScan, applicationStats, recentScans } = DEMO_DASHBOARD_DATA;

  return (
    <div
      role="region"
      aria-label="JobShield AI sample dashboard preview"
      className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
    >
      {/* Window header */}
      <div className="flex items-center justify-between border-b border-[#E5E5E5] bg-[#F5F5F5] px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full border border-[#D4D4D4] bg-[#FFFFFF]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[#D4D4D4] bg-[#FFFFFF]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[#D4D4D4] bg-[#FFFFFF]" />
          </div>
          <span className="h-3.5 w-px bg-[#E5E5E5]" aria-hidden="true" />
          <div className="flex items-center gap-1.5">
            <span className="flex h-5 w-5 items-center justify-center rounded bg-[#000000] text-[#FFFFFF]">
              <Shield className="h-3 w-3" strokeWidth={2} />
            </span>
            <span className="text-xs font-semibold tracking-tight text-[#000000]">
              JobShield Workspace
            </span>
          </div>
        </div>

        <span className="rounded border border-[#E5E5E5] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-600">
          Demo Data
        </span>
      </div>

      <div className="grid sm:grid-cols-12">
        {/* Minimal workspace rail (non-interactive visual preview) */}
        <aside
          aria-hidden="true"
          className="hidden border-r border-[#E5E5E5] bg-[#FAFAFA] p-3 sm:col-span-3 sm:flex sm:flex-col sm:gap-1"
        >
          <p className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-wider text-neutral-500">
            Menu
          </p>
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-[11px] font-medium ${
                  item.active
                    ? 'bg-[#000000] text-[#FFFFFF]'
                    : 'text-neutral-600'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span className="truncate">{item.label}</span>
              </div>
            );
          })}
        </aside>

        {/* Main preview panel */}
        <div className="min-w-0 space-y-3.5 p-4 sm:col-span-9">
          {/* Featured Risk Analysis Card */}
          <div className="rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-500">
                  Job Risk Analysis · Sample
                </p>
                <p className="mt-1 text-sm font-semibold text-[#000000]">{featuredScan.role}</p>
                <p className="text-xs text-neutral-500">{featuredScan.company}</p>
              </div>

              <span className="inline-flex shrink-0 items-center rounded border border-[#000000] bg-[#000000] px-2 py-0.5 font-mono text-[10px] font-medium text-[#FFFFFF]">
                {featuredScan.riskLabel}
              </span>
            </div>

            <div className="mt-3.5">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium text-neutral-600">Sample Risk Score</span>
                <span className="font-mono text-base font-semibold tabular-nums tracking-tight text-[#000000]">
                  {featuredScan.riskScore}
                  <span className="text-xs font-normal text-neutral-500"> / 100</span>
                </span>
              </div>

              <div
                className="mt-1.5 h-2 w-full overflow-hidden rounded-full border border-[#E5E5E5] bg-[#F5F5F5]"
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

            <ul className="mt-3.5 space-y-1.5 border-t border-[#E5E5E5] pt-3">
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
          <div className="grid grid-cols-3 gap-2">
            {applicationStats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] px-3 py-2"
              >
                <p className="text-[11px] font-medium text-neutral-600">{stat.label}</p>
                <p className="mt-0.5 font-mono text-base font-semibold tabular-nums tracking-tight text-[#000000]">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {/* Recent Scans */}
          <div className="rounded-lg border border-[#E5E5E5] bg-[#FFFFFF]">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] px-3.5 py-2">
              <span className="text-xs font-semibold text-[#000000]">Recent Scans</span>
              <span className="font-mono text-[10px] text-neutral-500">Sample records</span>
            </div>

            <ul className="divide-y divide-[#E5E5E5]">
              {recentScans.map((scan) => (
                <li
                  key={scan.role}
                  className="flex items-center justify-between gap-2.5 px-3.5 py-2 transition-colors hover:bg-[#F5F5F5]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <FileText
                      className="h-3.5 w-3.5 shrink-0 text-neutral-500"
                      strokeWidth={1.75}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#000000]">{scan.role}</p>
                      <p className="text-[10px] text-neutral-500">{scan.type}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden font-mono text-[10px] tabular-nums text-neutral-600 sm:inline">
                      {scan.score}/100
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${badgeStyles[scan.tone]}`}
                    >
                      {scan.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-center font-mono text-[10px] text-neutral-500">
            Illustrative demo data only — no live scans or user metrics.
          </p>
        </div>
      </div>
    </div>
  );
}
