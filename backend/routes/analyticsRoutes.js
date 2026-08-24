import express from 'express';
import {
  getDashboardSummary,
  getProgressChart,
  getTopicChart,
  getCompanyChart,
  getLeaderboard,
} from '../controllers/analyticsController.js';
import { validateQuery } from '../middleware/validateRequest.js';
import { protect } from '../middleware/auth.js';
import { progressChartQuerySchema, leaderboardQuerySchema } from '../validation/analyticsValidation.js';

const router = express.Router();

router.use(protect);

router.get('/dashboard', getDashboardSummary);
router.get('/progress', validateQuery(progressChartQuerySchema), getProgressChart);
router.get('/topics', getTopicChart);
router.get('/companies', getCompanyChart);
router.get('/leaderboard', validateQuery(leaderboardQuerySchema), getLeaderboard);

export default router;
