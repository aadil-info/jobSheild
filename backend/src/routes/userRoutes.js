import { Router } from 'express';
import {
  changePassword,
  deleteAccount,
  deleteAvatar,
  getAvatar,
  getProfile,
  logoutAllDevices,
  updatePreferences,
  updateProfile,
  uploadAvatar,
} from '../controllers/userController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { uploadAvatarSingle } from '../middleware/uploadMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  avatarFilenameParamSchema,
  changePasswordSchema,
  deleteAccountSchema,
  updatePreferencesSchema,
  updateProfileSchema,
} from '../validators/userValidator.js';

const router = Router();

router.use(requireAuth);

router.get('/profile', getProfile);
router.put('/profile', validate(updateProfileSchema), updateProfile);
router.post('/profile/avatar', uploadAvatarSingle, uploadAvatar);
router.get(
  '/profile/avatar/:filename',
  validate(avatarFilenameParamSchema, 'params'),
  getAvatar,
);
router.delete('/profile/avatar', deleteAvatar);

router.put('/password', authRateLimiter, validate(changePasswordSchema), changePassword);
router.post('/logout-all', authRateLimiter, logoutAllDevices);
router.put('/preferences', validate(updatePreferencesSchema), updatePreferences);
router.delete('/account', authRateLimiter, validate(deleteAccountSchema), deleteAccount);

export default router;
