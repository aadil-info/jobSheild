import { z } from 'zod';

export const MAX_CAREER_MESSAGE_LENGTH = 2000;

export const chatMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Please enter a message before sending.')
    .max(
      MAX_CAREER_MESSAGE_LENGTH,
      `Message must be at most ${MAX_CAREER_MESSAGE_LENGTH} characters.`,
    ),
  conversationId: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((value) => !value || /^[a-fA-F0-9]{24}$/.test(value), {
      message: 'Invalid conversation identifier.',
    }),
  includeContext: z.boolean().optional().default(true),
});

export const conversationIdParamSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid conversation identifier.'),
});

export const listConversationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});
