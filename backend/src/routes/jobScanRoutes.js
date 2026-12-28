import { Router } from 'express';
import {
  analyzeJob,
  deleteScan,
  getMyScans,
  getScanById,
} from '../controllers/jobScanController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { aiRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  analyzeJobSchema,
  listScansQuerySchema,
  scanIdParamSchema,
} from '../validators/jobScanValidator.js';

const router = Router();

router.use(requireAuth);

router.post('/analyze', aiRateLimiter, validate(analyzeJobSchema), analyzeJob);
router.get('/history', validate(listScansQuerySchema, 'query'), getMyScans);
router.get('/scans', validate(listScansQuerySchema, 'query'), getMyScans);
router.get('/scans/:id', validate(scanIdParamSchema, 'params'), getScanById);
router.delete('/scans/:id', validate(scanIdParamSchema, 'params'), deleteScan);

export default router;
