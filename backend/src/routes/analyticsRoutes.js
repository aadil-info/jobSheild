import { Router } from 'express';
import {
  handleActivity,
  handleApplications,
  handleJobRisk,
  handleOverview,
} from '../controllers/analyticsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { activityQuerySchema } from '../validators/analyticsValidator.js';

const router = Router();

router.use(requireAuth);

router.get('/overview', handleOverview);
router.get('/activity', validate(activityQuerySchema, 'query'), handleActivity);
router.get('/job-risk', handleJobRisk);
router.get('/applications', handleApplications);

export default router;
