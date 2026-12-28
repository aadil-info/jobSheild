import { z } from 'zod';

const optionalHttpUrl = z
  .string()
  .trim()
  .max(2048, 'Company website URL is too long.')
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
    { message: 'Company website URL must start with http:// or https://.' },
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

export const analyzeOfferBodySchema = z.object({
  companyWebsite: optionalHttpUrl,
  recruiterEmail: optionalEmail,
});

export const offerIdParamSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid offer verification identifier.'),
});

export const listOfferQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
});
