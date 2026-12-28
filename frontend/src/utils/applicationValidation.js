import { z } from 'zod';
import { APPLICATION_STATUSES, JOB_TYPES } from '../constants/applicationConstants.js';

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const applicationSchema = z.object({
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
  jobDescription: z.string().trim().max(10000, 'Job description is too long.'),
  jobLocation: z
    .string()
    .trim()
    .min(2, 'Job location is required.')
    .max(160, 'Job location is too long.'),
  jobType: z.enum(JOB_TYPES),
  jobUrl: z
    .string()
    .trim()
    .min(1, 'Job application URL is required.')
    .max(2048, 'URL is too long.')
    .refine(isValidHttpUrl, { message: 'URL must start with http:// or https://.' }),
  salaryRange: z.string().trim().max(120, 'Salary range is too long.'),
  applicationDate: z.string().trim().min(1, 'Application date is required.'),
  status: z.enum(APPLICATION_STATUSES),
  recruiterName: z.string().trim().max(120, 'Recruiter name is too long.'),
  recruiterEmail: z
    .string()
    .trim()
    .max(254, 'Email is too long.')
    .refine((v) => !v || z.string().email().safeParse(v).success, {
      message: 'Please enter a valid email address.',
    }),
  interviewDate: z.string().trim(),
  interviewMeetingLink: z
    .string()
    .trim()
    .max(2048, 'Meeting link is too long.')
    .refine((v) => !v || isValidHttpUrl(v), {
      message: 'Meeting link must start with http:// or https://.',
    }),
  interviewNotes: z.string().trim().max(5000, 'Interview notes are too long.'),
  notes: z.string().trim().max(5000, 'Notes are too long.'),
});
