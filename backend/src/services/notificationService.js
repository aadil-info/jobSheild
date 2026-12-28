import mongoose from 'mongoose';
import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

function ensureDatabaseReady() {
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(
      503,
      'Database is not connected. Configure MONGO_URI and ensure MongoDB is running.',
    );
  }
}

function buildActiveVisibilityClause(now = new Date()) {
  return {
    $or: [{ scheduledAt: null }, { scheduledAt: { $lte: now } }],
  };
}

export async function createNotification(userId, payload) {
  ensureDatabaseReady();

  const record = await Notification.create({
    userId,
    title: payload.title,
    message: payload.message,
    type: payload.type || 'custom_reminder',
    relatedResourceId: payload.relatedResourceId || '',
    scheduledAt: payload.scheduledAt ? new Date(payload.scheduledAt) : null,
  });

  return record.toPublicJSON();
}

export async function recordEventNotification(
  userId,
  { title, message, type, relatedResourceId = '', scheduledAt = null, dedupeKey },
) {
  if (mongoose.connection.readyState !== 1) {
    return null;
  }

  try {
    if (dedupeKey) {
      const doc = await Notification.findOneAndUpdate(
        { userId, dedupeKey },
        {
          $setOnInsert: {
            userId,
            title,
            message,
            type,
            relatedResourceId: String(relatedResourceId || ''),
            scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
            dedupeKey,
            isRead: false,
          },
        },
        { upsert: true, new: true },
      );
      return doc.toPublicJSON();
    }

    const doc = await Notification.create({
      userId,
      title,
      message,
      type,
      relatedResourceId: String(relatedResourceId || ''),
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
    });
    return doc.toPublicJSON();
  } catch (error) {
    // Ignore duplicate key race conditions; never fail the primary user action.
    if (error?.code === 11000) {
      return null;
    }
    logger.warn({ err: error, type }, 'Failed to record event notification');
    return null;
  }
}

export async function getUserNotifications(
  userId,
  { filter = 'all', page = 1, limit = 20 } = {},
) {
  ensureDatabaseReady();

  const userObjectId = new mongoose.Types.ObjectId(userId);
  const now = new Date();
  const activeClause = buildActiveVisibilityClause(now);

  let queryFilter;
  if (filter === 'unread') {
    queryFilter = { userId: userObjectId, isRead: false, ...activeClause };
  } else if (filter === 'reminders') {
    queryFilter = { userId: userObjectId, scheduledAt: { $ne: null } };
  } else {
    queryFilter = { userId: userObjectId, ...activeClause };
  }

  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(queryFilter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments(queryFilter),
    Notification.countDocuments({
      userId: userObjectId,
      isRead: false,
      ...activeClause,
    }),
  ]);

  return {
    notifications: notifications.map((item) => item.toPublicJSON()),
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function markNotificationAsRead(userId, notificationId) {
  ensureDatabaseReady();

  const updated = await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { $set: { isRead: true } },
    { new: true },
  );

  if (!updated) {
    throw new ApiError(404, 'Notification not found.');
  }

  return updated.toPublicJSON();
}

export async function markAllNotificationsAsRead(userId) {
  ensureDatabaseReady();

  const userObjectId = new mongoose.Types.ObjectId(userId);
  const result = await Notification.updateMany(
    {
      userId: userObjectId,
      isRead: false,
      ...buildActiveVisibilityClause(new Date()),
    },
    { $set: { isRead: true } },
  );

  return { updatedCount: result.modifiedCount || 0 };
}

export async function deleteNotification(userId, notificationId) {
  ensureDatabaseReady();

  const deleted = await Notification.findOneAndDelete({ _id: notificationId, userId });
  if (!deleted) {
    throw new ApiError(404, 'Notification not found.');
  }

  return { id: deleted._id.toString() };
}
