import express from 'express';
import authRoutes from './authRoutes.js';
import companyRoutes from './companyRoutes.js';
import interviewRoutes from './interviewRoutes.js';
import resumeRoutes from './resumeRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import badgeRoutes from './badgeRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import userRoutes from './userRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = express.Router();

/**
 * Health check for this router mount (useful for uptime monitors
 * hitting /api/v1/health instead of the raw server root).
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    statusCode: 200,
    message: 'InterviewIQ API v1 is healthy.',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/companies', companyRoutes);
router.use('/interviews', interviewRoutes);
router.use('/resume', resumeRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/badges', badgeRoutes);
router.use('/notifications', notificationRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);

export default router;
