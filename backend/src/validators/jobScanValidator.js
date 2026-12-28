import { z } from 'zod';

const optionalHttpUrl = z
  .string()
  .trim()
  .max(2048, 'Job posting URL is too long.')
  .optional()
  .default('')
  .refine(
    (value) => {
      if (!value) return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Job posting URL must start with http:// or https://.' },
  );

const optionalEmail = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'Recruiter email is too long.')
  .optional()
  .default('')
  .refine(
    (value) => {
      if (!value) return true;
      return z.string().email().safeParse(value).success;
    },
    { message: 'Please enter a valid recruiter email address.' },
  );

export const analyzeJobSchema = z.object({
  jobTitle: z
    .string()
    .trim()
    .min(2, 'Job title must be at least 2 characters.')
    .max(160, 'Job title must be at most 160 characters.'),
  companyName: z
    .string()
    .trim()
    .min(2, 'Company name must be at least 2 characters.')
    .max(160, 'Company name must be at most 160 characters.'),
  jobDescription: z
    .string()
    .trim()
    .min(20, 'Please provide at least 20 characters of the job description.')
    .max(12000, 'Job description must be at most 12,000 characters.'),
  jobUrl: optionalHttpUrl,
  recruiterEmail: optionalEmail,
});

export const scanIdParamSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid scan identifier.'),
});

export const listScansQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
});
