import mongoose from 'mongoose';
import { OFFER_DISCLAIMER, OfferLetterAnalysis } from '../models/OfferLetterAnalysis.js';
import { ApiError } from '../utils/ApiError.js';
import { analyzeOfferLetterWithGemini } from './ai/geminiService.js';
import { extractDocumentText, sanitizeOriginalFileName } from './fileParserService.js';
import { recordEventNotification } from './notificationService.js';

function ensureDatabaseReady() {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(
      503,
      'Database is not connected. Configure MONGO_URI and ensure MongoDB is running.',
    );
  }
}

export async function analyzeAndSaveOfferLetter(userId, file, meta = {}) {
  ensureDatabaseReady();

  if (!file) {
    throw new ApiError(400, 'Please upload a PDF or DOCX offer letter file.');
  }

  const safeFileName = sanitizeOriginalFileName(file.originalname, 'offer-letter.pdf');
  let extracted;

  try {
    extracted = await extractDocumentText(file, 'offer letter');
  } finally {
    // Discard uploaded file buffer immediately after text extraction.
    file.buffer = null;
  }

  const analysis = await analyzeOfferLetterWithGemini({
    documentText: extracted.text,
    companyWebsite: meta.companyWebsite || '',
    recruiterEmail: meta.recruiterEmail || '',
    wasTruncated: extracted.wasTruncated,
  });

  // Never persist original file bytes or raw extracted document text.
  const record = await OfferLetterAnalysis.create({
    userId,
    originalFileName: safeFileName,
    companyWebsite: meta.companyWebsite || '',
    recruiterEmail: meta.recruiterEmail || '',
    riskScore: analysis.riskScore,
    riskLevel: analysis.riskLevel,
    summary: analysis.summary,
    extractedDetails: analysis.extractedDetails,
    redFlags: analysis.redFlags,
    positiveSignals: analysis.positiveSignals,
    suspiciousClauses: analysis.suspiciousClauses,
    recommendations: analysis.recommendations,
    disclaimer: OFFER_DISCLAIMER,
  });

  await recordEventNotification(userId, {
    title: `Offer verification completed: ${safeFileName}`,
    message: `Preliminary offer assessment finished (${record.riskLevel} Risk, ${record.riskScore}/100).`,
    type: 'offer_analysis_completed',
    relatedResourceId: record._id.toString(),
    dedupeKey: `offer:${record._id.toString()}`,
  });

  return record.toPublicJSON();
}

export async function getUserOfferHistory(userId, { limit = 20, page = 1 } = {}) {
  ensureDatabaseReady();

  const skip = (page - 1) * limit;
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [analyses, counts] = await Promise.all([
    OfferLetterAnalysis.find({ userId: userObjectId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    OfferLetterAnalysis.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: '$riskLevel', count: { $sum: 1 } } },
    ]),
  ]);

  const stats = {
    totalAnalyses: 0,
    lowCount: 0,
    mediumCount: 0,
    highCount: 0,
  };

  for (const row of counts) {
    stats.totalAnalyses += row.count;
    if (row._id === 'Low') stats.lowCount = row.count;
    if (row._id === 'Medium') stats.mediumCount = row.count;
    if (row._id === 'High') stats.highCount = row.count;
  }

  return {
    analyses: analyses.map((item) => item.toPublicJSON()),
    stats,
    pagination: {
      page,
      limit,
      total: stats.totalAnalyses,
      totalPages: Math.max(1, Math.ceil(stats.totalAnalyses / limit)),
    },
  };
}

export async function getUserOfferById(userId, id) {
  ensureDatabaseReady();

  const record = await OfferLetterAnalysis.findOne({ _id: id, userId });
  if (!record) {
    throw new ApiError(404, 'Offer letter analysis not found.');
  }

  return record.toPublicJSON();
}

export async function deleteUserOffer(userId, id) {
  ensureDatabaseReady();

  const deleted = await OfferLetterAnalysis.findOneAndDelete({ _id: id, userId });
  if (!deleted) {
    throw new ApiError(404, 'Offer letter analysis not found.');
  }

  return { id: deleted._id.toString() };
}
