import { Router } from 'express';
import {
  analyzeResume,
  deleteResume,
  getResumeById,
  getResumeHistory,
} from '../controllers/resumeController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { aiRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { uploadResumeSingle } from '../middleware/uploadMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  analyzeResumeBodySchema,
  listResumeQuerySchema,
  resumeIdParamSchema,
} from '../validators/resumeValidator.js';

const router = Router();

router.use(requireAuth);

router.post(
  '/analyze',
  aiRateLimiter,
  uploadResumeSingle,
  validate(analyzeResumeBodySchema),
  analyzeResume,
);
router.get('/history', validate(listResumeQuerySchema, 'query'), getResumeHistory);
router.get('/:id', validate(resumeIdParamSchema, 'params'), getResumeById);
router.delete('/:id', validate(resumeIdParamSchema, 'params'), deleteResume);

export default router;
