import { z } from 'zod';

export const analyzeResumeBodySchema = z.object({
  targetJobRole: z
    .string()
    .trim()
    .max(160, 'Target job role must be at most 160 characters.')
    .optional()
    .default(''),
});

export const resumeIdParamSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid resume analysis identifier.'),
});

export const listResumeQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
});
