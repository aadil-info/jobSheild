import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { corsOptions } from './config/cors.js';
import { env } from './config/env.js';
import { errorMiddleware } from './middleware/errorMiddleware.js';
import { notFoundMiddleware } from './middleware/notFoundMiddleware.js';
import { apiRateLimiter } from './middleware/rateLimitMiddleware.js';
import { sanitizeRequestMiddleware } from './middleware/sanitizeMiddleware.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import authRoutes from './routes/authRoutes.js';
import careerRoutes from './routes/careerRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import jobScanRoutes from './routes/jobScanRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import offerLetterRoutes from './routes/offerLetterRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import userRoutes from './routes/userRoutes.js';
import routes from './routes/index.js';
import { logger } from './utils/logger.js';

const app = express();

app.disable('x-powered-by');
if (env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'same-origin' },
    referrerPolicy: { policy: 'no-referrer' },
  }),
);
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(sanitizeRequestMiddleware);
app.use(pinoHttp({ logger }));

app.use('/api/health', healthRoutes);
app.use('/api', apiRateLimiter);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/career', careerRoutes);
app.use('/api/jobs', jobScanRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/offer-letters', offerLetterRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/users', userRoutes);
app.use('/api/v1', routes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
