import mongoose from 'mongoose';
import { APPLICATION_STATUSES } from '../constants/applicationStatus.js';
import { Application } from '../models/Application.js';
import { CareerConversation } from '../models/CareerConversation.js';
import { JobScan } from '../models/JobScan.js';
import { OfferLetterAnalysis } from '../models/OfferLetterAnalysis.js';
import { ResumeAnalysis } from '../models/ResumeAnalysis.js';
import { ApiError } from '../utils/ApiError.js';

function ensureDatabaseReady() {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(
      503,
      'Database is not connected. Configure MONGO_URI and ensure MongoDB is running.',
    );
  }
}

export function formatDateKeyInTimeZone(date, timeZone = 'UTC') {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const map = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

export function buildDateBuckets(days, timeZone = 'UTC', now = new Date()) {
  const buckets = [];
  const labelFmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    month: 'short',
    day: 'numeric',
  });

  // Step backwards in 24h increments and deduplicate by timezone-local YYYY-MM-DD.
  const seen = new Set();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = formatDateKeyInTimeZone(d, timeZone);
    if (!seen.has(key)) {
      seen.add(key);
      buckets.push({
        date: key,
        label: labelFmt.format(d),
        jobScans: 0,
        resumeAnalyses: 0,
        offerVerifications: 0,
        applications: 0,
      });
    }
  }

  return buckets;
}

export async function getOverviewAnalytics(userId) {
  ensureDatabaseReady();
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [
    totalJobScans,
    highRiskJobScans,
    totalResumeAnalyses,
    totalOfferVerifications,
    applicationAgg,
    interviewsScheduled,
    totalCareerConversations,
  ] = await Promise.all([
    JobScan.countDocuments({ userId: userObjectId }),
    JobScan.countDocuments({ userId: userObjectId, riskLevel: 'High' }),
    ResumeAnalysis.countDocuments({ userId: userObjectId }),
    OfferLetterAnalysis.countDocuments({ userId: userObjectId }),
    Application.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.countDocuments({
      userId: userObjectId,
      interviewDate: { $ne: null },
    }),
    CareerConversation.countDocuments({ userId: userObjectId }),
  ]);

  let totalApplications = 0;
  let interviewStageCount = 0;
  let offersReceived = 0;

  for (const row of applicationAgg) {
    totalApplications += row.count;
    if (row._id === 'Interview') interviewStageCount = row.count;
    if (row._id === 'Offer') offersReceived = row.count;
  }

  return {
    totalJobScans,
    totalResumeAnalyses,
    totalOfferVerifications,
    totalApplications,
    highRiskJobScans,
    interviewsScheduled,
    interviewStageCount,
    offersReceived,
    totalCareerConversations,
    notes: {
      counts: 'Exact record counts belonging strictly to your account.',
      risk: 'High-risk job counts reflect preliminary AI risk assessments, not confirmed fraud.',
    },
  };
}

async function aggregateDailyCounts(Model, userObjectId, dateField, startDate, timeZone) {
  const rows = await Model.aggregate([
    {
      $match: {
        userId: userObjectId,
        [dateField]: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: `$${dateField}`,
            timezone: timeZone,
          },
        },
        count: { $sum: 1 },
      },
    },
  ]);

  return new Map(rows.map((row) => [row._id, row.count]));
}

export async function getActivityAnalytics(userId, { days = 30, tz = 'UTC' } = {}) {
  ensureDatabaseReady();
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const now = new Date();
  // Pad start window by 1 extra day to safely cover timezone offsets before bucketing.
  const startDate = new Date(now.getTime() - (days + 1) * 24 * 60 * 60 * 1000);
  const buckets = buildDateBuckets(days, tz, now);
  const bucketMap = new Map(buckets.map((bucket) => [bucket.date, bucket]));

  const [jobMap, resumeMap, offerMap, appMap] = await Promise.all([
    aggregateDailyCounts(JobScan, userObjectId, 'createdAt', startDate, tz),
    aggregateDailyCounts(ResumeAnalysis, userObjectId, 'createdAt', startDate, tz),
    aggregateDailyCounts(OfferLetterAnalysis, userObjectId, 'createdAt', startDate, tz),
    aggregateDailyCounts(Application, userObjectId, 'applicationDate', startDate, tz),
  ]);

  const totals = {
    jobScans: 0,
    resumeAnalyses: 0,
    offerVerifications: 0,
    applications: 0,
  };

  for (const [dateKey, bucket] of bucketMap.entries()) {
    bucket.jobScans = jobMap.get(dateKey) || 0;
    bucket.resumeAnalyses = resumeMap.get(dateKey) || 0;
    bucket.offerVerifications = offerMap.get(dateKey) || 0;
    bucket.applications = appMap.get(dateKey) || 0;

    totals.jobScans += bucket.jobScans;
    totals.resumeAnalyses += bucket.resumeAnalyses;
    totals.offerVerifications += bucket.offerVerifications;
    totals.applications += bucket.applications;
  }

  return {
    range: {
      days,
      timezone: tz,
      startDate: buckets[0]?.date || null,
      endDate: buckets[buckets.length - 1]?.date || null,
    },
    totals,
    timeline: buckets,
  };
}

export async function getJobRiskAnalytics(userId) {
  ensureDatabaseReady();
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [grouped, overallAvg, recentHighRisk] = await Promise.all([
    JobScan.aggregate([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: '$riskLevel',
          count: { $sum: 1 },
          avgScore: { $avg: '$riskScore' },
        },
      },
    ]),
    JobScan.aggregate([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          avgScore: { $avg: '$riskScore' },
        },
      },
    ]),
    JobScan.find({ userId: userObjectId, riskLevel: 'High' })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('jobTitle companyName riskScore riskLevel summary createdAt'),
  ]);

  const distribution = {
    Low: 0,
    Medium: 0,
    High: 0,
  };

  for (const row of grouped) {
    if (row._id in distribution) {
      distribution[row._id] = row.count;
    }
  }

  const totalScans = overallAvg[0]?.total || 0;
  const averageRiskScore =
    overallAvg[0]?.avgScore != null ? Math.round(overallAvg[0].avgScore) : null;

  return {
    totalScans,
    averageRiskScore,
    distribution,
    recentHighRisk: recentHighRisk.map((scan) => ({
      id: scan._id.toString(),
      jobTitle: scan.jobTitle,
      companyName: scan.companyName,
      riskScore: scan.riskScore,
      riskLevel: scan.riskLevel,
      summary: scan.summary,
      createdAt: scan.createdAt,
    })),
    disclaimer:
      'Risk levels and average scores reflect preliminary AI estimates based on submitted text—not confirmed fraud determinations.',
  };
}

export async function getApplicationAnalytics(userId) {
  ensureDatabaseReady();
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const grouped = await Application.aggregate([
    { $match: { userId: userObjectId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const counts = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0]));
  let total = 0;

  for (const row of grouped) {
    if (row._id in counts) {
      counts[row._id] = row.count;
      total += row.count;
    }
  }

  const pipeline = APPLICATION_STATUSES.map((status) => ({
    status,
    count: counts[status],
  }));

  const submittedCount =
    counts.Applied + counts.Assessment + counts.Interview + counts.Offer + counts.Rejected;
  const reachedInterviewCount = counts.Interview + counts.Offer;

  return {
    total,
    counts,
    pipeline,
    conversions: {
      submittedCount,
      reachedInterviewCount,
      offerCount: counts.Offer,
      appliedToInterviewRate:
        submittedCount > 0 ? Math.round((reachedInterviewCount / submittedCount) * 100) : null,
      interviewToOfferRate:
        reachedInterviewCount > 0 ? Math.round((counts.Offer / reachedInterviewCount) * 100) : null,
    },
  };
}
