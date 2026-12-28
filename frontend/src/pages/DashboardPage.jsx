import {
  AlertCircle,
  ArrowUpRight,
  FileCheck2,
  FileText,
  FolderKanban,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AnalyticsSection from '../components/features/dashboard/AnalyticsSection.jsx';
import QuickActions from '../components/features/dashboard/QuickActions.jsx';
import RecentActivityTable from '../components/features/dashboard/RecentActivityTable.jsx';
import StatCard from '../components/features/dashboard/StatCard.jsx';
import { STATUS_BADGE_STYLES } from '../constants/applicationConstants.js';
import { useAuth } from '../hooks/useAuth.js';
import { getApiErrorMessage } from '../services/apiClient.js';
import { getApplicationsRequest } from '../services/applicationService.js';
import { getMyJobScansRequest } from '../services/jobScanService.js';
import { getOfferLetterHistoryRequest } from '../services/offerLetterService.js';
import { getResumeHistoryRequest } from '../services/resumeService.js';

const riskPillStyles = {
  High: 'border border-[#000000] bg-[#000000] text-[#FFFFFF]',
  Medium: 'border border-[#000000] bg-[#FFFFFF] text-[#000000]',
  Low: 'border border-[#E5E5E5] bg-[#F5F5F5] text-neutral-700',
};

function formatShortDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function DashboardPage() {
  const { user } = useAuth();
  const firstName = user?.name?.trim()?.split(/\s+/)[0] || 'there';

  const [scans, setScans] = useState([]);
  const [stats, setStats] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [resumeStats, setResumeStats] = useState(null);
  const [offers, setOffers] = useState([]);
  const [offerStats, setOfferStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [appStats, setAppStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchDashboardData() {
      setIsLoading(true);
      setLoadError('');
      try {
        const [jobResult, resumeResult, offerResult, appResult] = await Promise.all([
          getMyJobScansRequest({ limit: 50 }),
          getResumeHistoryRequest({ limit: 5 }),
          getOfferLetterHistoryRequest({ limit: 5 }),
          getApplicationsRequest({ limit: 5 }),
        ]);

        if (!active) return;

        setScans(jobResult?.data?.scans || []);
        setStats(
          jobResult?.data?.stats || {
            totalScans: 0,
            safeCount: 0,
            mediumCount: 0,
            riskyCount: 0,
          },
        );
        setResumes(resumeResult?.data?.analyses || []);
        setResumeStats(
          resumeResult?.data?.stats || {
            totalAnalyses: 0,
            avgAtsScore: null,
          },
        );
        setOffers(offerResult?.data?.analyses || []);
        setOfferStats(
          offerResult?.data?.stats || {
            totalAnalyses: 0,
            lowCount: 0,
            mediumCount: 0,
            highCount: 0,
          },
        );
        setApplications(appResult?.data?.applications || []);
        setAppStats(
          appResult?.data?.stats || {
            total: 0,
            saved: 0,
            applied: 0,
            assessment: 0,
            interview: 0,
            offer: 0,
            rejected: 0,
          },
        );
      } catch (error) {
        if (active) {
          setLoadError(getApiErrorMessage(error, 'Unable to load dashboard records.'));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    fetchDashboardData();
    return () => {
      active = false;
    };
  }, []);

  const displayCount = (value) => (isLoading ? '...' : loadError ? '—' : String(value ?? 0));

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <section>
        <h2 className="text-2xl font-semibold tracking-tight text-[#000000] sm:text-3xl">
          Welcome back, {firstName}
        </h2>
        <p className="mt-1.5 text-sm text-neutral-600">
          Review job postings, check documents, and keep track of your applications from one place.
        </p>
      </section>

      {loadError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-[#000000] bg-[#F5F5F5] px-4 py-3 text-xs leading-relaxed text-[#000000]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{loadError}</span>
        </div>
      )}

      {/* Overview Stats */}
      <section aria-label="Overview statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Job Scans"
          value={displayCount(stats?.totalScans)}
          detail="Saved in your account"
          icon={ShieldCheck}
        />
        <StatCard
          label="Safe Jobs"
          value={displayCount(stats?.safeCount)}
          detail="Low risk assessments"
          icon={ShieldCheck}
        />
        <StatCard
          label="Risky Jobs"
          value={displayCount(stats?.riskyCount)}
          detail="High risk assessments"
          icon={ShieldAlert}
        />
        <StatCard
          label="Applications Tracked"
          value={displayCount(appStats?.total)}
          detail={
            appStats
              ? `${appStats.applied} applied · ${appStats.interview} interview · ${appStats.offer} offer`
              : 'Saved in your account'
          }
          icon={FolderKanban}
        />
      </section>

      {/* Quick Actions */}
      <QuickActions />

      {/* Real Application Breakdown */}
      <section aria-label="Application pipeline breakdown" className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: 'Total Applications', value: appStats?.total },
          { label: 'Applied', value: appStats?.applied },
          { label: 'Interviews', value: appStats?.interview },
          { label: 'Offers', value: appStats?.offer },
          { label: 'Rejected', value: appStats?.rejected },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3.5"
          >
            <p className="text-xs font-medium text-neutral-600">{item.label}</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#000000]">
              {displayCount(item.value)}
            </p>
          </div>
        ))}
      </section>

      {/* Analytics Charts */}
      <AnalyticsSection scans={scans} stats={stats} />

      {/* Recent Job Scans */}
      <RecentActivityTable scans={scans} isLoading={isLoading} error={loadError} />

      {/* Recent Resume Analyses */}
      <section aria-labelledby="recent-resumes-heading">
        <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] px-5 py-4">
            <div>
              <h2
                id="recent-resumes-heading"
                className="text-base font-semibold tracking-tight text-[#000000]"
              >
                Recent Resume Analyses
              </h2>
              <p className="mt-0.5 text-xs text-neutral-500">
                {resumeStats?.totalAnalyses
                  ? `${resumeStats.totalAnalyses} saved · Avg est. ATS score ${resumeStats.avgAtsScore ?? '—'}/100`
                  : 'Your saved resume feedback reports'}
              </p>
            </div>
            <Link
              to="/dashboard/resume-analyzer"
              className="text-xs font-medium text-[#000000] underline-offset-4 hover:underline"
            >
              Analyze resume
            </Link>
          </div>

          {!isLoading && !loadError && resumes.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <FileText className="mx-auto h-5 w-5 text-neutral-400" strokeWidth={1.75} />
              <p className="mt-3 text-sm font-medium text-[#000000]">No resume reports yet</p>
              <p className="mt-1 text-xs text-neutral-500">
                Upload a PDF or DOCX resume to receive structured improvement notes.
              </p>
              <Link
                to="/dashboard/resume-analyzer"
                className="mt-4 inline-flex items-center rounded-md bg-[#000000] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-neutral-800"
              >
                Upload Resume
              </Link>
            </div>
          ) : resumes.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    <th scope="col" className="px-5 py-3">
                      File
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Target Role
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Est. ATS Score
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
                  {resumes.map((item) => (
                    <tr key={item.id} className="transition-colors hover:bg-[#FAFAFA]">
                      <td className="px-5 py-3.5 font-medium text-[#000000]">
                        {item.originalFileName}
                      </td>
                      <td className="px-5 py-3.5 text-neutral-600">
                        {item.targetJobRole || 'General review'}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#000000]">
                        {item.atsScore} / 100
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap text-neutral-600">
                        {formatShortDate(item.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          to={`/dashboard/resume-analyzer?analysis=${item.id}`}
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
          ) : null}
        </div>
      </section>

      {/* Recent Offer Verifications */}
      <section aria-labelledby="recent-offers-heading">
        <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] px-5 py-4">
            <div>
              <h2
                id="recent-offers-heading"
                className="text-base font-semibold tracking-tight text-[#000000]"
              >
                Recent Offer Verifications
              </h2>
              <p className="mt-0.5 text-xs text-neutral-500">
                {offerStats?.totalAnalyses
                  ? `${offerStats.totalAnalyses} saved · ${offerStats.highCount || 0} high risk`
                  : 'Your saved preliminary offer letter checks'}
              </p>
            </div>
            <Link
              to="/dashboard/offer-verifier"
              className="text-xs font-medium text-[#000000] underline-offset-4 hover:underline"
            >
              Verify offer
            </Link>
          </div>

          {!isLoading && !loadError && offers.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <FileCheck2 className="mx-auto h-5 w-5 text-neutral-400" strokeWidth={1.75} />
              <p className="mt-3 text-sm font-medium text-[#000000]">No offer verifications yet</p>
              <p className="mt-1 text-xs text-neutral-500">
                Upload a PDF or DOCX offer letter to inspect clauses and compensation terms.
              </p>
              <Link
                to="/dashboard/offer-verifier"
                className="mt-4 inline-flex items-center rounded-md bg-[#000000] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-neutral-800"
              >
                Verify Offer Letter
              </Link>
            </div>
          ) : offers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    <th scope="col" className="px-5 py-3">
                      Document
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
                  {offers.map((item) => (
                    <tr key={item.id} className="transition-colors hover:bg-[#FAFAFA]">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-[#000000]">{item.originalFileName}</p>
                        <p className="text-xs text-neutral-500">
                          {item.extractedDetails?.companyName || 'Company not stated'}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#000000]">
                        {item.riskScore} / 100
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded px-2 py-0.5 font-mono text-[11px] font-medium ${
                            riskPillStyles[item.riskLevel] || riskPillStyles.Medium
                          }`}
                        >
                          {item.riskLevel}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap text-neutral-600">
                        {formatShortDate(item.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          to={`/dashboard/offer-verifier?offer=${item.id}`}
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
          ) : null}
        </div>
      </section>

      {/* Recent Applications */}
      <section aria-labelledby="recent-apps-heading">
        <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] px-5 py-4">
            <div>
              <h2
                id="recent-apps-heading"
                className="text-base font-semibold tracking-tight text-[#000000]"
              >
                Recent Applications
              </h2>
              <p className="mt-0.5 text-xs text-neutral-500">
                Latest roles tracked inside your account
              </p>
            </div>
            <Link
              to="/dashboard/applications"
              className="text-xs font-medium text-[#000000] underline-offset-4 hover:underline"
            >
              Manage tracker
            </Link>
          </div>

          {!isLoading && !loadError && applications.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <FolderKanban className="mx-auto h-5 w-5 text-neutral-400" strokeWidth={1.75} />
              <p className="mt-3 text-sm font-medium text-[#000000]">No applications tracked yet</p>
              <p className="mt-1 text-xs text-neutral-500">
                Add job opportunities to track statuses, interviews, and preparation notes.
              </p>
              <Link
                to="/dashboard/applications"
                className="mt-4 inline-flex items-center rounded-md bg-[#000000] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-neutral-800"
              >
                Open Application Tracker
              </Link>
            </div>
          ) : applications.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E5E5E5] bg-[#F5F5F5] font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    <th scope="col" className="px-5 py-3">
                      Role &amp; Company
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Location
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Applied
                    </th>
                    <th scope="col" className="px-5 py-3 text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5] text-sm">
                  {applications.map((item) => (
                    <tr key={item.id} className="transition-colors hover:bg-[#FAFAFA]">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-[#000000]">{item.jobTitle}</p>
                        <p className="text-xs text-neutral-500">{item.companyName}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-neutral-600">
                        {item.jobLocation} ({item.jobType})
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded px-2 py-0.5 font-mono text-[11px] font-medium ${
                            STATUS_BADGE_STYLES[item.status] || STATUS_BADGE_STYLES.Saved
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap text-neutral-600">
                        {formatShortDate(item.applicationDate)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          to="/dashboard/applications"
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
          ) : null}
        </div>
      </section>
    </div>
  );
}
