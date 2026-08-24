import Badge from '../models/Badge.js';
import Achievement from '../models/Achievement.js';
import Interview from '../models/Interview.js';
import Resume from '../models/Resume.js';
import Notification from '../models/Notification.js';
import { recalculateLevel } from './interviewService.js';
import { emitToUser } from '../sockets/socketHandler.js';
import logger from '../utils/logger.js';

/**
 * Checks a single badge's unlock criteria against the user's current
 * state (and, where needed, a fresh DB aggregate).
 */
const evaluateCriteria = async (user, badge) => {
  const { type, threshold } = badge.criteria;

  switch (type) {
    case 'streak_days':
      return user.gamification.currentStreak >= threshold;

    case 'interviews_completed':
      return user.gamification.totalInterviews >= threshold;

    case 'questions_attempted':
      return user.gamification.totalQuestionsAttempted >= threshold;

    case 'average_score': {
      const [agg] = await Interview.aggregate([
        { $match: { user: user._id, status: 'completed' } },
        { $group: { _id: null, avg: { $avg: '$summary.overallScore' } } },
      ]);
      return Boolean(agg) && agg.avg >= threshold;
    }

    case 'ats_score': {
      const resume = await Resume.findOne({ user: user._id, isActive: true }).sort({ version: -1 });
      return Boolean(resume) && resume.atsScore >= threshold;
    }

    case 'company_interviews': {
      const count = await Interview.countDocuments({
        user: user._id,
        company: { $ne: null },
        status: 'completed',
      });
      return count >= threshold;
    }

    case 'manual':
    default:
      return false;
  }
};

/**
 * Evaluates all active badges against the given user, awards any newly
 * unlocked ones (creates Achievement records, grants XP, recalculates
 * level, sends a notification + real-time socket event), and returns
 * the list of newly unlocked badges.
 *
 * Safe to call after any gamification-relevant event: interview
 * completion, resume upload, streak update, etc. Already-unlocked
 * badges are skipped automatically.
 *
 * @param {import('mongoose').Document} user - a loaded, unsaved-changes-ok User document
 * @param {import('socket.io').Server} [io] - optional, for real-time push
 */
export const checkAndAwardBadges = async (user, io) => {
  const badges = await Badge.find({ isActive: true });
  const alreadyUnlockedIds = new Set(
    (await Achievement.find({ user: user._id }).select('badge')).map((a) => String(a.badge))
  );

  const newlyUnlocked = [];

  for (const badge of badges) {
    if (alreadyUnlockedIds.has(String(badge._id))) continue;

    let earned = false;
    try {
      earned = await evaluateCriteria(user, badge);
    } catch (error) {
      logger.error(`Badge criteria evaluation failed for "${badge.name}": ${error.message}`);
      continue;
    }

    if (earned) {
      await Achievement.create({ user: user._id, badge: badge._id, context: 'auto-unlocked' });
      user.gamification.xp += badge.xpReward;
      user.gamification.badges.push(badge._id);
      newlyUnlocked.push(badge);
    }
  }

  if (newlyUnlocked.length > 0) {
    user.gamification.level = recalculateLevel(user.gamification.xp);
    await user.save({ validateBeforeSave: false });

    for (const badge of newlyUnlocked) {
      const notification = await Notification.create({
        user: user._id,
        type: 'badge_unlocked',
        title: `Badge Unlocked: ${badge.name}`,
        message: badge.description,
        link: '/achievements',
        metadata: { badgeId: badge._id, rarity: badge.rarity },
      });

      if (io) {
        emitToUser(io, user._id, 'notification:new', notification);
        emitToUser(io, user._id, 'badge:unlocked', badge);
      }
    }
  }

  return newlyUnlocked;
};

export default checkAndAwardBadges;
