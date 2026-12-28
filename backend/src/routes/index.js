import { Router } from 'express';
import analyticsRoutes from './analyticsRoutes.js';
import applicationRoutes from './applicationRoutes.js';
import authRoutes from './authRoutes.js';
import careerRoutes from './careerRoutes.js';
import healthRoutes from './healthRoutes.js';
import jobScanRoutes from './jobScanRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import offerLetterRoutes from './offerLetterRoutes.js';
import resumeRoutes from './resumeRoutes.js';
import userRoutes from './userRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/applications', applicationRoutes);
router.use('/career', careerRoutes);
router.use('/jobs', jobScanRoutes);
router.use('/notifications', notificationRoutes);
router.use('/offer-letters', offerLetterRoutes);
router.use('/resume', resumeRoutes);
router.use('/users', userRoutes);

export default router;
