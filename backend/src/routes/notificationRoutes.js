import { Router } from 'express';
import {
  handleCreateNotification,
  handleDeleteNotification,
  handleGetNotifications,
  handleMarkAllAsRead,
  handleMarkAsRead,
} from '../controllers/notificationController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  createNotificationSchema,
  listNotificationsQuerySchema,
  notificationIdParamSchema,
} from '../validators/notificationValidator.js';

const router = Router();

router.use(requireAuth);

router.post('/', validate(createNotificationSchema), handleCreateNotification);
router.get('/', validate(listNotificationsQuerySchema, 'query'), handleGetNotifications);
// Keep /read-all above /:id/read so Express does not treat "read-all" as an :id parameter.
router.patch('/read-all', handleMarkAllAsRead);
router.patch('/:id/read', validate(notificationIdParamSchema, 'params'), handleMarkAsRead);
router.delete('/:id', validate(notificationIdParamSchema, 'params'), handleDeleteNotification);

export default router;
