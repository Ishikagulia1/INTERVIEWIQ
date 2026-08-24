import User from '../models/User.js';
import Resume from '../models/Resume.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  getProgressSeries,
  getTopicPerformance,
  getCompanyPerformance,
  getWeakTopics,
  getRecentInterviews,
} from '../services/analyticsService.js';

// @desc    Get aggregated dashboard summary (stats cards, streak, recent
//          interviews, recommended practice, weak topics)
// @route   GET /api/v1/analytics/dashboard
// @access  Private
export const getDashboardSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [latestResume, recentInterviews, weakTopics, weeklySeries] = await Promise.all([
    Resume.findOne({ user: userId, isActive: true }).sort({ version: -1 }).select('atsScore version updatedAt'),
    getRecentInterviews(userId, 5),
    getWeakTopics(userId, 5),
    getProgressSeries(userId, 'daily', 7),
  ]);

  const summary = {
    stats: {
      totalInterviews: req.user.gamification.totalInterviews,
      totalQuestionsAttempted: req.user.gamification.totalQuestionsAttempted,
      xp: req.user.gamification.xp,
      level: req.user.gamification.level,
      currentStreak: req.user.gamification.currentStreak,
      longestStreak: req.user.gamification.longestStreak,
      atsScore: latestResume?.atsScore ?? null,
      badgesEarned: req.user.gamification.badges.length,
    },
    weeklyAnalytics: weeklySeries,
    recentInterviews,
    weakTopics,
    recommendedPractice: weakTopics.map((t) => ({
      topic: t.topic,
      reason: `Your average score in ${t.topic} is ${t.averageScore}/10 — practicing this could raise your overall performance.`,
    })),
  };

  return res.status(200).json(new ApiResponse(200, summary, 'Dashboard summary fetched successfully.'));
});

// @desc    Get time-series progress data for line charts
// @route   GET /api/v1/analytics/progress
// @access  Private
export const getProgressChart = asyncHandler(async (req, res) => {
  const { period, days } = req.query;
  const series = await getProgressSeries(req.user._id, period, days);

  return res.status(200).json(new ApiResponse(200, { period, series }, 'Progress data fetched successfully.'));
});

// @desc    Get per-topic performance for radar/pie charts
// @route   GET /api/v1/analytics/topics
// @access  Private
export const getTopicChart = asyncHandler(async (req, res) => {
  const topics = await getTopicPerformance(req.user._id);
  return res.status(200).json(new ApiResponse(200, { topics }, 'Topic performance fetched successfully.'));
});

// @desc    Get per-company performance breakdown
// @route   GET /api/v1/analytics/companies
// @access  Private
export const getCompanyChart = asyncHandler(async (req, res) => {
  const companies = await getCompanyPerformance(req.user._id);
  return res.status(200).json(new ApiResponse(200, { companies }, 'Company performance fetched successfully.'));
});

// @desc    Get global leaderboard ranked by XP
// @route   GET /api/v1/analytics/leaderboard
// @access  Private
export const getLeaderboard = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const skip = (page - 1) * limit;

  const [users, total, myRankDocs] = await Promise.all([
    User.find({ role: 'student', isBlocked: false })
      .select('name avatar gamification.xp gamification.level gamification.currentStreak gamification.totalInterviews')
      .sort({ 'gamification.xp': -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments({ role: 'student', isBlocked: false }),
    User.countDocuments({
      role: 'student',
      isBlocked: false,
      'gamification.xp': { $gt: req.user.gamification.xp },
    }),
  ]);

  const leaderboard = users.map((u, index) => ({
    rank: skip + index + 1,
    userId: u._id,
    name: u.name,
    avatar: u.avatar,
    xp: u.gamification.xp,
    level: u.gamification.level,
    currentStreak: u.gamification.currentStreak,
    totalInterviews: u.gamification.totalInterviews,
    isCurrentUser: String(u._id) === String(req.user._id),
  }));

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        leaderboard,
        myRank: myRankDocs + 1,
        pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
      },
      'Leaderboard fetched successfully.'
    )
  );
});
