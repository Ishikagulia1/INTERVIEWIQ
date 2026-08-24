import Notification from '../models/Notification.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Get the authenticated user's notifications (paginated, filterable)
// @route   GET /api/v1/notifications
// @access  Private
export const getMyNotifications = asyncHandler(async (req, res) => {
  const { isRead, page, limit } = req.query;

  const filter = { user: req.user._id };
  if (typeof isRead === 'boolean') filter.isRead = isRead;

  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: req.user._id, isRead: false }),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      { notifications, unreadCount, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } },
      'Notifications fetched successfully.'
    )
  );
});

// @desc    Get just the unread notification count (for the navbar bell badge)
// @route   GET /api/v1/notifications/unread-count
// @access  Private
export const getUnreadCount = asyncHandler(async (req, res) => {
  const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
  return res.status(200).json(new ApiResponse(200, { unreadCount }, 'Unread count fetched successfully.'));
});

// @desc    Mark a single notification as read
// @route   PATCH /api/v1/notifications/:id/read
// @access  Private
export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: { isRead: true } },
    { new: true }
  );

  if (!notification) {
    throw ApiError.notFound('Notification not found.');
  }

  return res.status(200).json(new ApiResponse(200, { notification }, 'Notification marked as read.'));
});

// @desc    Mark all notifications as read
// @route   PATCH /api/v1/notifications/read-all
// @access  Private
export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { $set: { isRead: true } });
  return res.status(200).json(new ApiResponse(200, null, 'All notifications marked as read.'));
});

// @desc    Delete a notification
// @route   DELETE /api/v1/notifications/:id
// @access  Private
export const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });

  if (!notification) {
    throw ApiError.notFound('Notification not found.');
  }

  return res.status(200).json(new ApiResponse(200, null, 'Notification deleted.'));
});
