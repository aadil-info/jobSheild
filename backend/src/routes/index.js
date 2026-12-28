import { Router } from 'express';
import applicationRoutes from './applicationRoutes.js';
import authRoutes from './authRoutes.js';
import healthRoutes from './healthRoutes.js';
import jobScanRoutes from './jobScanRoutes.js';
import offerLetterRoutes from './offerLetterRoutes.js';
import resumeRoutes from './resumeRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/applications', applicationRoutes);
router.use('/jobs', jobScanRoutes);
router.use('/offer-letters', offerLetterRoutes);
router.use('/resume', resumeRoutes);

export default router;
