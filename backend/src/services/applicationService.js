import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { ApiError } from '../utils/ApiError.js';
import { recordEventNotification } from './notificationService.js';

function ensureDatabaseReady() {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(
      503,
      'Database is not connected. Configure MONGO_URI and ensure MongoDB is running.',
    );
  }
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeDates(payload) {
  const normalized = { ...payload };
  if (normalized.applicationDate !== undefined) {
    normalized.applicationDate = new Date(normalized.applicationDate);
  }
  if (normalized.interviewDate !== undefined) {
    normalized.interviewDate = normalized.interviewDate ? new Date(normalized.interviewDate) : null;
  }
  return normalized;
}

export async function createApplication(userId, payload) {
  ensureDatabaseReady();

  const record = await Application.create({
    ...normalizeDates(payload),
    userId,
  });

  return record.toPublicJSON();
}

export async function listApplications(
  userId,
  { search = '', status = 'All', sort = 'newest', page = 1, limit = 20 } = {},
) {
  ensureDatabaseReady();

  const userObjectId = new mongoose.Types.ObjectId(userId);
  const filter = { userId: userObjectId };

  if (status && status !== 'All') {
    filter.status = status;
  }

  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { companyName: safeRegex },
      { jobTitle: safeRegex },
      { jobLocation: safeRegex },
      { recruiterName: safeRegex },
    ];
  }

  const sortOrder = sort === 'oldest' ? 1 : -1;
  const skip = (page - 1) * limit;

  const [applications, filteredTotal, statusCounts] = await Promise.all([
    Application.find(filter)
      .sort({ applicationDate: sortOrder, createdAt: sortOrder })
      .skip(skip)
      .limit(limit),
    Application.countDocuments(filter),
    Application.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const stats = {
    total: 0,
    saved: 0,
    applied: 0,
    assessment: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
  };

  for (const row of statusCounts) {
    stats.total += row.count;
    const key = String(row._id || '').toLowerCase();
    if (key in stats) {
      stats[key] = row.count;
    }
  }

  return {
    applications: applications.map((item) => item.toPublicJSON()),
    stats,
    pagination: {
      page,
      limit,
      total: filteredTotal,
      totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
    },
  };
}

export async function getApplicationById(userId, applicationId) {
  ensureDatabaseReady();

  const record = await Application.findOne({ _id: applicationId, userId });
  if (!record) {
    throw new ApiError(404, 'Application not found.');
  }

  return record.toPublicJSON();
}

export async function updateApplication(userId, applicationId, payload) {
  ensureDatabaseReady();

  // Only fetch prior document when status is changing to avoid an extra roundtrip.
  let previousStatus = null;
  if (payload.status !== undefined) {
    const existing = await Application.findOne({ _id: applicationId, userId }).select('status');
    if (!existing) {
      throw new ApiError(404, 'Application not found.');
    }
    previousStatus = existing.status;
  }

  const updated = await Application.findOneAndUpdate(
    { _id: applicationId, userId },
    { $set: normalizeDates(payload) },
    { new: true, runValidators: true },
  );

  if (!updated) {
    throw new ApiError(404, 'Application not found.');
  }

  if (payload.status && previousStatus !== null && payload.status !== previousStatus) {
    await recordEventNotification(userId, {
      title: `Status updated: ${updated.jobTitle}`,
      message: `Application for ${updated.companyName} moved from ${previousStatus} to ${updated.status}.`,
      type: 'application_status_update',
      relatedResourceId: updated._id.toString(),
    });
  }

  return updated.toPublicJSON();
}

export async function deleteApplication(userId, applicationId) {
  ensureDatabaseReady();

  const deleted = await Application.findOneAndDelete({ _id: applicationId, userId });
  if (!deleted) {
    throw new ApiError(404, 'Application not found.');
  }

  return { id: deleted._id.toString() };
}
