import { Router } from 'express';
import {
  handleChat,
  handleDeleteConversation,
  handleGetConversation,
  handleListConversations,
} from '../controllers/careerController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { aiRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  chatMessageSchema,
  conversationIdParamSchema,
  listConversationsQuerySchema,
} from '../validators/careerValidator.js';

const router = Router();

router.use(requireAuth);

router.post('/chat', aiRateLimiter, validate(chatMessageSchema), handleChat);
router.get(
  '/conversations',
  validate(listConversationsQuerySchema, 'query'),
  handleListConversations,
);
router.get(
  '/conversations/:id',
  validate(conversationIdParamSchema, 'params'),
  handleGetConversation,
);
router.delete(
  '/conversations/:id',
  validate(conversationIdParamSchema, 'params'),
  handleDeleteConversation,
);

export default router;
