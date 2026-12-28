import mongoose from 'mongoose';
import { ATS_DISCLAIMER, ResumeAnalysis } from '../models/ResumeAnalysis.js';
import { ApiError } from '../utils/ApiError.js';
import { analyzeResumeWithGemini } from './ai/geminiService.js';
import { extractResumeText, sanitizeOriginalFileName } from './fileParserService.js';
import { recordEventNotification } from './notificationService.js';

function ensureDatabaseReady() {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(
      503,
      'Database is not connected. Configure MONGO_URI and ensure MongoDB is running.',
    );
  }
}

export async function analyzeAndSaveResume(userId, file, targetJobRole = '') {
  ensureDatabaseReady();

  if (!file) {
    throw new ApiError(400, 'Please upload a PDF or DOCX resume file.');
  }

  const safeFileName = sanitizeOriginalFileName(file.originalname);
  let extracted;

  try {
    extracted = await extractResumeText(file);
  } finally {
    // Discard uploaded file buffer immediately after text extraction.
    file.buffer = null;
  }

  const analysis = await analyzeResumeWithGemini({
    resumeText: extracted.text,
    targetJobRole,
    wasTruncated: extracted.wasTruncated,
  });

  // Never persist original file bytes or raw extracted resume text.
  const record = await ResumeAnalysis.create({
    userId,
    originalFileName: safeFileName,
    targetJobRole: targetJobRole || '',
    atsScore: analysis.atsScore,
    summary: analysis.summary,
    strengths: analysis.strengths,
    weaknesses: analysis.weaknesses,
    skills: analysis.skills,
    missingSkills: analysis.missingSkills,
    sectionFeedback: analysis.sectionFeedback,
    recommendations: analysis.recommendations,
    keywordSuggestions: analysis.keywordSuggestions,
    disclaimer: ATS_DISCLAIMER,
  });

  await recordEventNotification(userId, {
    title: `Resume analysis completed: ${safeFileName}`,
    message: `Your resume review finished with an estimated ATS score of ${record.atsScore}/100.`,
    type: 'resume_analysis_completed',
    relatedResourceId: record._id.toString(),
    dedupeKey: `resume:${record._id.toString()}`,
  });

  return record.toPublicJSON();
}

export async function getUserResumeHistory(userId, { limit = 20, page = 1 } = {}) {
  ensureDatabaseReady();

  const skip = (page - 1) * limit;
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [analyses, agg] = await Promise.all([
    ResumeAnalysis.find({ userId: userObjectId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    ResumeAnalysis.aggregate([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: null,
          totalAnalyses: { $sum: 1 },
          avgAtsScore: { $avg: '$atsScore' },
        },
      },
    ]),
  ]);

  const totalAnalyses = agg[0]?.totalAnalyses || 0;
  const avgAtsScore = agg[0]?.avgAtsScore != null ? Math.round(agg[0].avgAtsScore) : null;

  return {
    analyses: analyses.map((item) => item.toPublicJSON()),
    stats: {
      totalAnalyses,
      avgAtsScore,
    },
    pagination: {
      page,
      limit,
      total: totalAnalyses,
      totalPages: Math.max(1, Math.ceil(totalAnalyses / limit)),
    },
  };
}

export async function getUserResumeById(userId, analysisId) {
  ensureDatabaseReady();

  const record = await ResumeAnalysis.findOne({ _id: analysisId, userId });
  if (!record) {
    throw new ApiError(404, 'Resume analysis not found.');
  }

  return record.toPublicJSON();
}

export async function deleteUserResume(userId, analysisId) {
  ensureDatabaseReady();

  const deleted = await ResumeAnalysis.findOneAndDelete({ _id: analysisId, userId });
  if (!deleted) {
    throw new ApiError(404, 'Resume analysis not found.');
  }

  return { id: deleted._id.toString() };
}
