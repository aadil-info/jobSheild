import { z } from 'zod';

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
    .min(20, 'Please enter at least 20 characters of the job description.')
    .max(12000, 'Job description must be at most 12,000 characters.'),
  jobUrl: z
    .string()
    .trim()
    .max(2048, 'Job posting URL is too long.')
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
      { message: 'URL must start with http:// or https://.' },
    ),
  recruiterEmail: z
    .string()
    .trim()
    .max(254, 'Email address is too long.')
    .refine(
      (value) => {
        if (!value) return true;
        return z.string().email().safeParse(value).success;
      },
      { message: 'Please enter a valid email address.' },
    ),
});
