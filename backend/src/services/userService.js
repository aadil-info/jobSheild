import fs from 'node:fs/promises';
import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { CareerConversation } from '../models/CareerConversation.js';
import { JobScan } from '../models/JobScan.js';
import { Notification } from '../models/Notification.js';
import { OfferLetterAnalysis } from '../models/OfferLetterAnalysis.js';
import { ResumeAnalysis } from '../models/ResumeAnalysis.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import {
  deleteAvatarFile,
  resolveAvatarFilePath,
  saveAvatarFile,
} from './avatarStorageService.js';

function ensureDatabaseReady() {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(
      503,
      'Database is not connected. Configure MONGO_URI and ensure MongoDB is reachable.',
    );
  }
}

export async function getUserProfile(userId) {
  ensureDatabaseReady();
  const user = await User.findById(userId).select('+avatar.key');
  if (!user) {
    throw new ApiError(404, 'User profile not found.');
  }
  return user.toPublicJSON();
}

export async function updateUserProfile(userId, payload) {
  ensureDatabaseReady();
  const user = await User.findById(userId).select('+avatar.key');
  if (!user) {
    throw new ApiError(404, 'User profile not found.');
  }

  // Explicit allowlist prevents updating email, password, role, tokenVersion, or avatar.
  if (payload.name !== undefined) user.name = payload.name;
  if (payload.phone !== undefined) user.phone = payload.phone;
  if (payload.location !== undefined) user.location = payload.location;
  if (payload.headline !== undefined) user.headline = payload.headline;
  if (payload.about !== undefined) user.about = payload.about;

  if (payload.career) {
    user.career = user.career || {};
    const careerFields = [
      'currentRole',
      'targetRole',
      'experienceLevel',
      'skills',
      'preferredLocation',
      'expectedSalary',
      'linkedinUrl',
      'githubUrl',
      'portfolioUrl',
    ];
    for (const field of careerFields) {
      if (payload.career[field] !== undefined) {
        user.career[field] = payload.career[field];
      }
    }
    user.markModified('career');
  }

  await user.save();
  return user.toPublicJSON();
}

export async function uploadUserAvatar(userId, file) {
  ensureDatabaseReady();
  if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
    throw new ApiError(400, 'Please select a valid JPEG, PNG, or WebP image file.');
  }

  const user = await User.findById(userId).select('+avatar.key +avatar.mimeType');
  if (!user) {
    throw new ApiError(404, 'User profile not found.');
  }

  const previousKey = user.avatar?.key || '';
  const saved = await saveAvatarFile(file.buffer);
  file.buffer = undefined;

  try {
    user.avatar = {
      key: saved.key,
      mimeType: saved.mimeType,
      updatedAt: new Date(),
    };
    user.markModified('avatar');
    await user.save();
  } catch (error) {
    await deleteAvatarFile(saved.key).catch(() => {});
    throw error;
  }

  if (previousKey && previousKey !== saved.key) {
    await deleteAvatarFile(previousKey).catch(() => {});
  }

  return user.toPublicJSON();
}

export async function getUserAvatarFile(userId, filename) {
  ensureDatabaseReady();
  const user = await User.findById(userId).select('+avatar.key +avatar.mimeType');
  if (!user || !user.avatar?.key || user.avatar.key !== filename) {
    throw new ApiError(404, 'Profile photo not found.');
  }

  const filePath = resolveAvatarFilePath(user.avatar.key);
  try {
    await fs.access(filePath);
  } catch {
    throw new ApiError(404, 'Profile photo not found.');
  }

  return {
    filePath,
    mimeType: user.avatar.mimeType || 'image/jpeg',
  };
}

export async function removeUserAvatar(userId) {
  ensureDatabaseReady();
  const user = await User.findById(userId).select('+avatar.key +avatar.mimeType');
  if (!user) {
    throw new ApiError(404, 'User profile not found.');
  }

  const previousKey = user.avatar?.key || '';
  user.avatar = {
    key: '',
    mimeType: '',
    updatedAt: null,
  };
  user.markModified('avatar');
  await user.save();

  if (previousKey) {
    await deleteAvatarFile(previousKey).catch(() => {});
  }

  return user.toPublicJSON();
}

export async function changeUserPassword(userId, { currentPassword, newPassword }) {
  ensureDatabaseReady();
  const user = await User.findById(userId).select('+password +tokenVersion');
  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }

  const isCurrentValid = await user.comparePassword(currentPassword);
  if (!isCurrentValid) {
    throw new ApiError(401, 'Current password is incorrect.');
  }

  user.password = newPassword;
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();
}

export async function logoutAllUserDevices(userId) {
  ensureDatabaseReady();
  const user = await User.findByIdAndUpdate(
    userId,
    { $inc: { tokenVersion: 1 } },
    { returnDocument: 'after' },
  );
  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }
}

export async function updateUserPreferences(userId, payload) {
  ensureDatabaseReady();
  const user = await User.findById(userId).select('+avatar.key');
  if (!user) {
    throw new ApiError(404, 'User profile not found.');
  }

  user.preferences = user.preferences || {};
  if (payload.emailNotifications !== undefined) {
    user.preferences.emailNotifications = payload.emailNotifications;
  }
  if (payload.interviewReminders !== undefined) {
    user.preferences.interviewReminders = payload.interviewReminders;
  }
  if (payload.followUpReminders !== undefined) {
    user.preferences.followUpReminders = payload.followUpReminders;
  }
  if (payload.theme !== undefined) {
    user.preferences.theme = payload.theme;
  }
  user.markModified('preferences');
  await user.save();

  return user.toPublicJSON();
}

export async function deleteUserAccount(userId, { password }) {
  ensureDatabaseReady();
  const user = await User.findById(userId).select('+password +avatar.key');
  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Incorrect password. Account deletion cancelled.');
  }

  const avatarKey = user.avatar?.key || '';
  const oid = user._id;

  await Promise.all([
    JobScan.deleteMany({ userId: oid }),
    ResumeAnalysis.deleteMany({ userId: oid }),
    OfferLetterAnalysis.deleteMany({ userId: oid }),
    Application.deleteMany({ userId: oid }),
    CareerConversation.deleteMany({ userId: oid }),
    Notification.deleteMany({ userId: oid }),
  ]);

  await User.deleteOne({ _id: oid });

  if (avatarKey) {
    await deleteAvatarFile(avatarKey).catch(() => {});
  }
}
