import { Router } from 'express';
import {
  handleCreateApplication,
  handleDeleteApplication,
  handleGetApplication,
  handleListApplications,
  handleUpdateApplication,
} from '../controllers/applicationController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  applicationIdParamSchema,
  createApplicationSchema,
  listApplicationsQuerySchema,
  updateApplicationSchema,
} from '../validators/applicationValidator.js';

const router = Router();

router.use(requireAuth);

router.post('/', validate(createApplicationSchema), handleCreateApplication);
router.get('/', validate(listApplicationsQuerySchema, 'query'), handleListApplications);
router.get('/:id', validate(applicationIdParamSchema, 'params'), handleGetApplication);
router.put(
  '/:id',
  validate(applicationIdParamSchema, 'params'),
  validate(updateApplicationSchema),
  handleUpdateApplication,
);
router.delete('/:id', validate(applicationIdParamSchema, 'params'), handleDeleteApplication);

export default router;
