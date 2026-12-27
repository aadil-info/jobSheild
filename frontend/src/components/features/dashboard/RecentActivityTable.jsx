import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DEMO_RECENT_ACTIVITY } from '../../../constants/dashboardData.js';

const riskBadgeStyles = {
  solid: 'border border-[#000000] bg-[#000000] text-[#FFFFFF]',
  outlined: 'border border-[#000000] bg-[#FFFFFF] text-[#000000]',
  muted: 'border border-[#E5E5E5] bg-[#F5F5F5] text-neutral-700',
};

export default function RecentActivityTable() {
  return (
    <section aria-labelledby="recent-activity-heading">
      <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] px-5 py-4">
          <div>
            <h2
              id="recent-activity-heading"
              className="text-base font-semibold tracking-tight text-[#000000]"
            >
              Recent Activity
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Sample job scan history until live backend scan modules are connected
            </p>
          </div>
          <span className="rounded border border-[#E5E5E5] bg-[#F5F5F5] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-600">
            Sample History
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                <th scope="col" className="px-5 py-3">
                  Opportunity
                </th>
                <th scope="col" className="px-5 py-3">
                  Type
                </th>
                <th scope="col" className="px-5 py-3">
                  Status
                </th>
                <th scope="col" className="px-5 py-3">
                  Risk
                </th>
                <th scope="col" className="px-5 py-3">
                  Date
                </th>
                <th scope="col" className="px-5 py-3 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5] text-sm">
              {DEMO_RECENT_ACTIVITY.map((row) => (
                <tr key={row.id} className="transition-colors hover:bg-[#FAFAFA]">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#000000]">{row.role}</p>
                    <p className="text-xs text-neutral-500">{row.company}</p>
                  </td>
                  <td className="px-5 py-3.5 text-neutral-600">{row.type}</td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex rounded border border-[#E5E5E5] bg-[#FFFFFF] px-2 py-0.5 text-xs font-medium text-neutral-700">
                      {row.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex rounded px-2 py-0.5 font-mono text-[11px] font-medium ${riskBadgeStyles[row.riskTone]}`}
                    >
                      {row.risk}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap text-neutral-600">
                    {row.date}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link
                      to={row.actionTo}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#000000] underline-offset-4 hover:underline"
                    >
                      View
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
