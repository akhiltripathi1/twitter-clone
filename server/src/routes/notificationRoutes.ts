import { Router } from 'express';
import {
  getNotifications,
  markAllRead,
  markRead,
  getUnreadCount,
} from '../controllers/notificationController';
import { protect, authHandler } from '../middleware/auth';

const router = Router();

router.get('/', protect, authHandler(getNotifications));
router.get('/unread-count', protect, authHandler(getUnreadCount));
router.put('/read', protect, authHandler(markAllRead));
router.put('/:id/read', protect, authHandler(markRead));

export default router;
