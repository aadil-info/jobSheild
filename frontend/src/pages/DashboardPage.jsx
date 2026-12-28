import {
  AlertCircle,
  Calendar,
  FileCheck2,
  FileText,
  FolderKanban,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import ActivityTrendsSection from '../components/features/dashboard/ActivityTrendsSection.jsx';
import ApplicationAnalyticsSection from '../components/features/dashboard/ApplicationAnalyticsSection.jsx';
import JobRiskAnalyticsSection from '../components/features/dashboard/JobRiskAnalyticsSection.jsx';
import QuickActions from '../components/features/dashboard/QuickActions.jsx';
import StatCard from '../components/features/dashboard/StatCard.jsx';
import { useAuth } from '../hooks/useAuth.js';
import {
  getActivityAnalyticsRequest,
  getApplicationAnalyticsRequest,
  getJobRiskAnalyticsRequest,
  getOverviewAnalyticsRequest,
} from '../services/analyticsService.js';
import { getApiErrorMessage } from '../services/apiClient.js';

export default function DashboardPage() {
  const { user } = useAuth();
  const firstName = user?.name?.trim()?.split(/\s+/)[0] || 'there';

  const [days, setDays] = useState(30);
  const [overview, setOverview] = useState(null);
  const [activity, setActivity] = useState(null);
  const [riskData, setRiskData] = useState(null);
  const [appData, setAppData] = useState(null);

  const [isLoadingCore, setIsLoadingCore] = useState(true);
  const [isLoadingActivity, setIsLoadingActivity] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadCoreAnalytics() {
      try {
        const [overviewRes, riskRes, appRes] = await Promise.all([
          getOverviewAnalyticsRequest(),
          getJobRiskAnalyticsRequest(),
          getApplicationAnalyticsRequest(),
        ]);

        if (!active) return;
        setOverview(overviewRes?.data || null);
        setRiskData(riskRes?.data || null);
        setAppData(appRes?.data || null);
        setLoadError('');
      } catch (error) {
        if (active) {
          setLoadError(getApiErrorMessage(error, 'Unable to load dashboard analytics.'));
        }
      } finally {
        if (active) {
          setIsLoadingCore(false);
        }
      }
    }

    loadCoreAnalytics();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadActivity() {
      setIsLoadingActivity(true);
      try {
        const res = await getActivityAnalyticsRequest({ days });
        if (active) {
          setActivity(res?.data || null);
        }
      } catch (error) {
        if (active) {
          setLoadError((prev) => prev || getApiErrorMessage(error, 'Unable to load activity data.'));
        }
      } finally {
        if (active) {
          setIsLoadingActivity(false);
        }
      }
    }

    loadActivity();
    return () => {
      active = false;
    };
  }, [days]);

  const showMetric = (value) => (isLoadingCore ? '...' : loadError ? '—' : String(value ?? 0));

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <section>
        <h2 className="text-2xl font-semibold tracking-tight text-[#000000] sm:text-3xl">
          Welcome back, {firstName}
        </h2>
        <p className="mt-1.5 text-sm text-neutral-600">
          Real-time counts from your account records alongside preliminary AI risk assessments.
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

      {/* 7 Required Overview KPI Cards */}
      <section aria-label="Overview statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Job Scans"
          value={showMetric(overview?.totalJobScans)}
          detail="Job postings analyzed"
          icon={ShieldCheck}
        />
        <StatCard
          label="Resume Analyses"
          value={showMetric(overview?.totalResumeAnalyses)}
          detail="Saved resume reports"
          icon={FileText}
        />
        <StatCard
          label="Offer Verifications"
          value={showMetric(overview?.totalOfferVerifications)}
          detail="Offer letters reviewed"
          icon={FileCheck2}
        />
        <StatCard
          label="Job Applications"
          value={showMetric(overview?.totalApplications)}
          detail="Total tracked roles"
          icon={FolderKanban}
        />
        <StatCard
          label="High-Risk Job Scans"
          value={showMetric(overview?.highRiskJobScans)}
          detail="Preliminary AI estimate"
          icon={ShieldAlert}
        />
        <StatCard
          label="Interviews Scheduled"
          value={showMetric(overview?.interviewsScheduled)}
          detail="With scheduled date/time"
          icon={Calendar}
        />
        <StatCard
          label="Offers Received"
          value={showMetric(overview?.offersReceived)}
          detail="Status marked as Offer"
          icon={Trophy}
        />
        <StatCard
          label="Career Conversations"
          value={showMetric(overview?.totalCareerConversations)}
          detail="Saved assistant chats"
          icon={MessageSquare}
        />
      </section>

      {/* Quick Actions */}
      <QuickActions />

      {/* Activity Trends (7d / 30d / 90d) */}
      <ActivityTrendsSection
        days={days}
        onDaysChange={setDays}
        activity={activity}
        isLoading={isLoadingActivity}
      />

      {/* Job Risk Analytics */}
      <JobRiskAnalyticsSection riskData={riskData} isLoading={isLoadingCore} />

      {/* Application Pipeline & Conversion Analytics */}
      <ApplicationAnalyticsSection appData={appData} isLoading={isLoadingCore} />
    </div>
  );
}
