import { AlertCircle, ArrowUpRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const riskBadgeStyles = {
  High: 'border border-[#000000] bg-[#000000] text-[#FFFFFF]',
  Medium: 'border border-[#000000] bg-[#FFFFFF] text-[#000000]',
  Low: 'border border-[#E5E5E5] bg-[#F5F5F5] text-neutral-700',
};

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function RecentActivityTable({ scans = [], isLoading = false, error = '' }) {
  return (
    <section aria-labelledby="recent-activity-heading">
      <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] px-5 py-4">
          <div>
            <h2
              id="recent-activity-heading"
              className="text-base font-semibold tracking-tight text-[#000000]"
            >
              Recent Scans
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Latest preliminary job risk assessments saved to your account
            </p>
          </div>
          <Link
            to="/dashboard/job-detector"
            className="text-xs font-medium text-[#000000] underline-offset-4 hover:underline"
          >
            New scan
          </Link>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#000000]" />
            <span>Loading recent scans...</span>
          </div>
        ) : error ? (
          <div className="p-5">
            <div className="flex items-start gap-2.5 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-4 py-3 text-xs text-neutral-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" strokeWidth={1.75} />
              <span>{error}</span>
            </div>
          </div>
        ) : scans.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-medium text-[#000000]">No scans recorded yet</p>
            <p className="mt-1 text-xs text-neutral-500">
              Analyze a job posting in the Job Scam Detector to see real history here.
            </p>
            <Link
              to="/dashboard/job-detector"
              className="mt-4 inline-flex items-center rounded-md bg-[#000000] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-neutral-800"
            >
              Scan a Job
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                  <th scope="col" className="px-5 py-3">
                    Opportunity
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Score
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Risk Level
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
                {scans.slice(0, 5).map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-[#FAFAFA]">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#000000]">{row.jobTitle}</p>
                      <p className="text-xs text-neutral-500">{row.companyName}</p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#000000]">
                      {row.riskScore} / 100
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 font-mono text-[11px] font-medium ${
                          riskBadgeStyles[row.riskLevel] || riskBadgeStyles.Medium
                        }`}
                      >
                        {row.riskLevel}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap text-neutral-600">
                      {formatDate(row.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/dashboard/job-detector?scan=${row.id}`}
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
        )}
      </div>
    </section>
  );
}
