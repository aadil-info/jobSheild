import mongoose from 'mongoose';
import { NOTIFICATION_TYPES } from '../constants/notificationTypes.js';

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Notification title is required'],
      trim: true,
      maxlength: [140, 'Title is too long'],
    },
    message: {
      type: String,
      required: [true, 'Notification message is required'],
      trim: true,
      maxlength: [1000, 'Message is too long'],
    },
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      required: true,
      default: 'custom_reminder',
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    relatedResourceId: {
      type: String,
      default: '',
      trim: true,
      maxlength: [64, 'Related resource identifier is too long'],
    },
    scheduledAt: {
      type: Date,
      default: null,
      index: true,
    },
    dedupeKey: {
      type: String,
      trim: true,
      maxlength: [200, 'Deduplication key is too long'],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        ret.userId = ret.userId.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.dedupeKey;
        return ret;
      },
    },
  },
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, scheduledAt: 1 });
notificationSchema.index(
  { userId: 1, dedupeKey: 1 },
  {
    unique: true,
    partialFilterExpression: { dedupeKey: { $type: 'string' } },
  },
);

notificationSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    userId: this.userId.toString(),
    title: this.title,
    message: this.message,
    type: this.type,
    isRead: this.isRead,
    relatedResourceId: this.relatedResourceId,
    scheduledAt: this.scheduledAt,
    createdAt: this.createdAt,
  };
};

export const Notification = mongoose.model('Notification', notificationSchema);
