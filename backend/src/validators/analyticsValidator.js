import { z } from 'zod';

function isValidTimeZone(tz) {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export const activityQuerySchema = z.object({
  days: z
    .enum(['7', '30', '90'])
    .optional()
    .default('30')
    .transform((value) => Number(value)),
  tz: z
    .string()
    .trim()
    .max(64)
    .optional()
    .default('UTC')
    .refine(isValidTimeZone, { message: 'Invalid IANA timezone identifier.' }),
});
