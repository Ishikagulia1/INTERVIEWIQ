import express from 'express';
import { getAllBadges, getMyAchievements, markAchievementsSeen } from '../controllers/badgeController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getAllBadges);
router.get('/my', protect, getMyAchievements);
router.patch('/my/seen', protect, markAchievementsSeen);

export default router;
