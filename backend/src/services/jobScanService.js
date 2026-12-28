import mongoose from 'mongoose';
import { JobScan, PRELIMINARY_DISCLAIMER } from '../models/JobScan.js';
import { ApiError } from '../utils/ApiError.js';
import { analyzeJobWithGemini } from './ai/geminiService.js';
import { recordEventNotification } from './notificationService.js';

function ensureDatabaseReady() {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(
      503,
      'Database is not connected. Configure MONGO_URI and ensure MongoDB is running.',
    );
  }
}

export async function analyzeAndSaveJobScan(userId, jobInput) {
  ensureDatabaseReady();

  const analysis = await analyzeJobWithGemini(jobInput);

  const scan = await JobScan.create({
    userId,
    jobTitle: jobInput.jobTitle,
    companyName: jobInput.companyName,
    jobDescription: jobInput.jobDescription,
    jobUrl: jobInput.jobUrl || '',
    recruiterEmail: jobInput.recruiterEmail || '',
    riskScore: analysis.riskScore,
    riskLevel: analysis.riskLevel,
    summary: analysis.summary,
    redFlags: analysis.redFlags,
    positiveSignals: analysis.positiveSignals,
    recommendations: analysis.recommendations,
    disclaimer: PRELIMINARY_DISCLAIMER,
  });

  await recordEventNotification(userId, {
    title: `Job scan completed: ${scan.jobTitle}`,
    message: `Preliminary risk assessment for ${scan.companyName} finished (${scan.riskLevel} Risk, ${scan.riskScore}/100).`,
    type: 'job_scan_completed',
    relatedResourceId: scan._id.toString(),
    dedupeKey: `job_scan:${scan._id.toString()}`,
  });

  return scan.toPublicJSON();
}

export async function getUserJobScans(userId, { limit = 20, page = 1 } = {}) {
  ensureDatabaseReady();

  const skip = (page - 1) * limit;
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [scans, counts] = await Promise.all([
    JobScan.find({ userId: userObjectId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    JobScan.aggregate([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: '$riskLevel',
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const stats = {
    totalScans: 0,
    safeCount: 0,
    mediumCount: 0,
    riskyCount: 0,
  };

  for (const row of counts) {
    stats.totalScans += row.count;
    if (row._id === 'Low') stats.safeCount = row.count;
    if (row._id === 'Medium') stats.mediumCount = row.count;
    if (row._id === 'High') stats.riskyCount = row.count;
  }

  return {
    scans: scans.map((scan) => scan.toPublicJSON()),
    stats,
    pagination: {
      page,
      limit,
      total: stats.totalScans,
      totalPages: Math.max(1, Math.ceil(stats.totalScans / limit)),
    },
  };
}

export async function getUserJobScanById(userId, scanId) {
  ensureDatabaseReady();

  const scan = await JobScan.findOne({ _id: scanId, userId });
  if (!scan) {
    throw new ApiError(404, 'Job scan not found.');
  }

  return scan.toPublicJSON();
}

export async function deleteUserJobScan(userId, scanId) {
  ensureDatabaseReady();

  const deleted = await JobScan.findOneAndDelete({ _id: scanId, userId });
  if (!deleted) {
    throw new ApiError(404, 'Job scan not found.');
  }

  return { id: deleted._id.toString() };
}
