import { Response } from 'express';
import Notification from '../models/Notification';
import { AuthRequest } from '../middleware/auth';

// @desc    Get notifications for current user
// @route   GET /api/notifications
export const getNotifications = async (req: AuthRequest, res: Response) => {
  const notifications = await Notification.find({ recipient: req.user!._id })
    .populate('sender', 'name username avatar')
    .populate('tweet', 'content')
    .sort({ createdAt: -1 })
    .limit(50);
  res.json(notifications);
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read
export const markAllRead = async (req: AuthRequest, res: Response) => {
  await Notification.updateMany({ recipient: req.user!._id, read: false }, { read: true });
  res.json({ message: 'All notifications marked as read' });
};

// @desc    Mark single notification as read
// @route   PUT /api/notifications/:id/read
export const markRead = async (req: AuthRequest, res: Response) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user!._id },
    { read: true },
    { new: true }
  );
  if (!notification) {
    res.status(404).json({ message: 'Notification not found' });
    return;
  }
  res.json(notification);
};

// @desc    Get unread notification count
// @route   GET /api/notifications/unread-count
export const getUnreadCount = async (req: AuthRequest, res: Response) => {
  const count = await Notification.countDocuments({ recipient: req.user!._id, read: false });
  res.json({ count });
};
