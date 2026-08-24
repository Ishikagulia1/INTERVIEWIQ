import Badge from '../models/Badge.js';
import Achievement from '../models/Achievement.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Get the full catalog of active badges (public - shown to all users)
// @route   GET /api/v1/badges
// @access  Public
export const getAllBadges = asyncHandler(async (req, res) => {
  const badges = await Badge.find({ isActive: true }).sort({ category: 1, 'criteria.threshold': 1 });
  return res.status(200).json(new ApiResponse(200, { badges }, 'Badge catalog fetched successfully.'));
});

// @desc    Get the authenticated user's unlocked achievements
// @route   GET /api/v1/badges/my
// @access  Private
export const getMyAchievements = asyncHandler(async (req, res) => {
  const achievements = await Achievement.find({ user: req.user._id })
    .populate('badge')
    .sort({ unlockedAt: -1 });

  return res.status(200).json(new ApiResponse(200, { achievements }, 'Achievements fetched successfully.'));
});

// @desc    Mark all unseen achievements as seen (clears "new badge" UI indicator)
// @route   PATCH /api/v1/badges/my/seen
// @access  Private
export const markAchievementsSeen = asyncHandler(async (req, res) => {
  await Achievement.updateMany({ user: req.user._id, seen: false }, { $set: { seen: true } });
  return res.status(200).json(new ApiResponse(200, null, 'Achievements marked as seen.'));
});
