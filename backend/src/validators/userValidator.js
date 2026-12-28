import { z } from 'zod';
import { EXPERIENCE_LEVELS, THEME_PREFERENCES } from '../models/User.js';
import { SAFE_AVATAR_KEY_REGEX } from '../services/avatarStorageService.js';

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(300, 'URL must be at most 300 characters.')
  .refine((value) => {
    if (!value) return true;
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Please enter a valid http:// or https:// URL.');

const optionalPhoneSchema = z
  .string()
  .trim()
  .max(30, 'Phone number must be at most 30 characters.')
  .refine((value) => !value || /^[+\d\s().-]{5,30}$/.test(value), {
    message: 'Please enter a valid phone number.',
  });

const skillsSchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, 'Skill cannot be empty.')
      .max(50, 'Each skill must be at most 50 characters.'),
  )
  .max(30, 'You can add up to 30 technical skills.')
  .transform((items) => {
    const seen = new Set();
    const deduped = [];
    for (const item of items) {
      const key = item.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        deduped.push(item);
      }
    }
    return deduped;
  });

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters.')
      .max(80, 'Full name must be at most 80 characters.')
      .optional(),
    phone: optionalPhoneSchema.optional(),
    location: z.string().trim().max(120, 'Location must be at most 120 characters.').optional(),
    headline: z.string().trim().max(140, 'Headline must be at most 140 characters.').optional(),
    about: z.string().trim().max(1500, 'About section must be at most 1500 characters.').optional(),
    career: z
      .object({
        currentRole: z
          .string()
          .trim()
          .max(100, 'Current job role must be at most 100 characters.')
          .optional(),
        targetRole: z
          .string()
          .trim()
          .max(100, 'Target job role must be at most 100 characters.')
          .optional(),
        experienceLevel: z.enum(EXPERIENCE_LEVELS).optional(),
        skills: skillsSchema.optional(),
        preferredLocation: z
          .string()
          .trim()
          .max(120, 'Preferred location must be at most 120 characters.')
          .optional(),
        expectedSalary: z
          .string()
          .trim()
          .max(60, 'Expected salary must be at most 60 characters.')
          .optional(),
        linkedinUrl: optionalHttpUrlSchema.optional(),
        githubUrl: optionalHttpUrlSchema.optional(),
        portfolioUrl: optionalHttpUrlSchema.optional(),
      })
      .strict()
      .optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one profile field to update.',
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, 'Current password is required.')
      .max(128, 'Password is too long.'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters.')
      .max(128, 'New password must be at most 128 characters.')
      .regex(/[a-z]/, 'New password must include at least one lowercase letter.')
      .regex(/[A-Z]/, 'New password must include at least one uppercase letter.')
      .regex(/[0-9]/, 'New password must include at least one number.'),
  })
  .strict()
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from your current password.',
    path: ['newPassword'],
  });

export const updatePreferencesSchema = z
  .object({
    emailNotifications: z.boolean().optional(),
    interviewReminders: z.boolean().optional(),
    followUpReminders: z.boolean().optional(),
    theme: z.enum(THEME_PREFERENCES).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one preference to update.',
  });

export const deleteAccountSchema = z
  .object({
    password: z
      .string()
      .min(1, 'Please enter your current password to confirm account deletion.')
      .max(128, 'Password is too long.'),
  })
  .strict();

export const avatarFilenameParamSchema = z.object({
  filename: z.string().regex(SAFE_AVATAR_KEY_REGEX, 'Invalid avatar filename.'),
});
