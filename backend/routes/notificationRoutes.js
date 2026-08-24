import express from 'express';
import {
  getMyNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from '../controllers/notificationController.js';
import { validateQuery } from '../middleware/validateRequest.js';
import { protect } from '../middleware/auth.js';
import { listNotificationsQuerySchema } from '../validation/userValidation.js';

const router = express.Router();

router.use(protect);

router.get('/', validateQuery(listNotificationsQuerySchema), getMyNotifications);
router.get('/unread-count', getUnreadCount);
router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', markAsRead);
router.delete('/:id', deleteNotification);

export default router;
