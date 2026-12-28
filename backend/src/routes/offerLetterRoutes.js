import { Router } from 'express';
import {
  analyzeOfferLetter,
  deleteOffer,
  getOfferById,
  getOfferHistory,
} from '../controllers/offerLetterController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { aiRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { uploadOfferLetterSingle } from '../middleware/uploadMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  analyzeOfferBodySchema,
  listOfferQuerySchema,
  offerIdParamSchema,
} from '../validators/offerLetterValidator.js';

const router = Router();

router.use(requireAuth);

router.post(
  '/analyze',
  aiRateLimiter,
  uploadOfferLetterSingle,
  validate(analyzeOfferBodySchema),
  analyzeOfferLetter,
);
router.get('/history', validate(listOfferQuerySchema, 'query'), getOfferHistory);
router.get('/:id', validate(offerIdParamSchema, 'params'), getOfferById);
router.delete('/:id', validate(offerIdParamSchema, 'params'), deleteOffer);

export default router;
