import { z } from 'zod';
import { NOTIFICATION_TYPES } from '../constants/notificationTypes.js';

const optionalScheduledAt = z
  .union([z.string().trim(), z.null()])
  .optional()
  .transform((value) => (value ? value : null))
  .refine((value) => value === null || !Number.isNaN(Date.parse(value)), {
    message: 'Please provide a valid reminder date and time.',
  });

export const createNotificationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Title must be at least 2 characters.')
    .max(140, 'Title must be at most 140 characters.'),
  message: z
    .string()
    .trim()
    .min(2, 'Message must be at least 2 characters.')
    .max(1000, 'Message must be at most 1000 characters.'),
  type: z.enum(NOTIFICATION_TYPES).optional().default('custom_reminder'),
  relatedResourceId: z.string().trim().max(64).optional().default(''),
  scheduledAt: optionalScheduledAt,
});

export const notificationIdParamSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid notification identifier.'),
});

export const listNotificationsQuerySchema = z.object({
  filter: z.enum(['all', 'unread', 'reminders']).optional().default('all'),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});
