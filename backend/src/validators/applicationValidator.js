import { z } from 'zod';
import { APPLICATION_STATUSES, JOB_TYPES } from '../constants/applicationStatus.js';

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const requiredHttpUrl = z
  .string()
  .trim()
  .min(1, 'Job application URL is required.')
  .max(2048, 'Job application URL is too long.')
  .refine(isValidHttpUrl, { message: 'URL must start with http:// or https://.' });

const optionalHttpUrl = z
  .string()
  .trim()
  .max(2048, 'URL is too long.')
  .refine((v) => !v || isValidHttpUrl(v), {
    message: 'URL must start with http:// or https://.',
  });

const optionalEmail = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'Recruiter email is too long.')
  .refine((v) => !v || z.string().email().safeParse(v).success, {
    message: 'Please enter a valid recruiter email address.',
  });

const requiredDateField = z
  .string()
  .trim()
  .min(1, 'Application date is required.')
  .refine((v) => !Number.isNaN(Date.parse(v)), {
    message: 'Please provide a valid application date.',
  });

const optionalDateField = z
  .union([z.string().trim(), z.null()])
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || !Number.isNaN(Date.parse(v)), {
    message: 'Please provide a valid interview date and time.',
  });

const baseFields = {
  companyName: z
    .string()
    .trim()
    .min(2, 'Company name must be at least 2 characters.')
    .max(160, 'Company name is too long.'),
  jobTitle: z
    .string()
    .trim()
    .min(2, 'Job title must be at least 2 characters.')
    .max(160, 'Job title is too long.'),
  jobDescription: z.string().trim().max(10000),
  jobLocation: z
    .string()
    .trim()
    .min(2, 'Job location is required.')
    .max(160, 'Job location is too long.'),
  jobType: z.enum(JOB_TYPES, { message: 'Select Remote, Hybrid, or On-site.' }),
  jobUrl: requiredHttpUrl,
  salaryRange: z.string().trim().max(120),
  applicationDate: requiredDateField,
  status: z.enum(APPLICATION_STATUSES),
  recruiterName: z.string().trim().max(120),
  recruiterEmail: optionalEmail,
  interviewDate: optionalDateField,
  interviewMeetingLink: optionalHttpUrl,
  interviewNotes: z.string().trim().max(5000),
  notes: z.string().trim().max(5000),
};

export const createApplicationSchema = z.object({
  ...baseFields,
  jobDescription: baseFields.jobDescription.optional().default(''),
  salaryRange: baseFields.salaryRange.optional().default(''),
  status: baseFields.status.optional().default('Saved'),
  recruiterName: baseFields.recruiterName.optional().default(''),
  recruiterEmail: baseFields.recruiterEmail.optional().default(''),
  interviewDate: baseFields.interviewDate.optional().default(null),
  interviewMeetingLink: baseFields.interviewMeetingLink.optional().default(''),
  interviewNotes: baseFields.interviewNotes.optional().default(''),
  notes: baseFields.notes.optional().default(''),
});

export const updateApplicationSchema = z
  .object({
    companyName: baseFields.companyName.optional(),
    jobTitle: baseFields.jobTitle.optional(),
    jobDescription: baseFields.jobDescription.optional(),
    jobLocation: baseFields.jobLocation.optional(),
    jobType: baseFields.jobType.optional(),
    jobUrl: baseFields.jobUrl.optional(),
    salaryRange: baseFields.salaryRange.optional(),
    applicationDate: baseFields.applicationDate.optional(),
    status: baseFields.status.optional(),
    recruiterName: baseFields.recruiterName.optional(),
    recruiterEmail: baseFields.recruiterEmail.optional(),
    interviewDate: baseFields.interviewDate.optional(),
    interviewMeetingLink: baseFields.interviewMeetingLink.optional(),
    interviewNotes: baseFields.interviewNotes.optional(),
    notes: baseFields.notes.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update.',
  });

export const applicationIdParamSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid application identifier.'),
});

export const listApplicationsQuerySchema = z.object({
  search: z.string().trim().max(120).optional().default(''),
  status: z
    .enum(['All', ...APPLICATION_STATUSES])
    .optional()
    .default('All'),
  sort: z.enum(['newest', 'oldest']).optional().default('newest'),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});
