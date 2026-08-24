import Question from '../models/Question.js';
import User from '../models/User.js';

/**
 * Selects a pseudo-random set of active questions matching the given
 * interview configuration. Uses Mongo's $sample for randomization.
 */
export const selectQuestionsForInterview = async ({ type, companyId, topic, numQuestions = 8 }) => {
  const match = { isActive: true };

  if (companyId) {
    match.company = companyId;
  } else if (type && type !== 'Mixed') {
    match.category = type;
  }

  if (topic) {
    match.topic = topic;
  }

  const questions = await Question.aggregate([
    { $match: match },
    { $sample: { size: Number(numQuestions) } },
  ]);

  return questions;
};

/**
 * XP awarded per completed interview, scaled by overall performance.
 */
export const calculateXpReward = (overallScore) => {
  const base = 25;
  const bonus = Math.round((overallScore / 10) * 50);
  return base + bonus;
};

/**
 * Updates a user's streak counter based on the last activity date.
 * Call this once per day the user completes at least one interview.
 */
export const updateUserStreak = (user) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastActivity = user.gamification.lastActivityDate
    ? new Date(user.gamification.lastActivityDate)
    : null;

  if (lastActivity) {
    lastActivity.setHours(0, 0, 0, 0);
  }

  if (!lastActivity) {
    user.gamification.currentStreak = 1;
  } else {
    const diffDays = Math.round((today - lastActivity) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      // already logged activity today - streak unchanged
    } else if (diffDays === 1) {
      user.gamification.currentStreak += 1;
    } else {
      user.gamification.currentStreak = 1;
    }
  }

  user.gamification.lastActivityDate = today;
  user.gamification.longestStreak = Math.max(
    user.gamification.longestStreak,
    user.gamification.currentStreak
  );

  return user;
};

/**
 * Recomputes a user's level from their total XP using a simple
 * quadratic curve: level N requires N*100 cumulative XP.
 */
export const recalculateLevel = (xp) => {
  let level = 1;
  let required = 100;
  let remaining = xp;

  while (remaining >= required) {
    remaining -= required;
    level += 1;
    required = level * 100;
  }

  return level;
};

/**
 * Applies XP gain, streak update, and level recalculation to a user
 * document after they complete an interview. Does NOT save — caller
 * is responsible for calling user.save().
 */
export const applyGamificationRewards = (user, { xpEarned }) => {
  user.gamification.xp += xpEarned;
  user.gamification.level = recalculateLevel(user.gamification.xp);
  user.gamification.totalInterviews += 1;
  updateUserStreak(user);
  return user;
};

export default {
  selectQuestionsForInterview,
  calculateXpReward,
  updateUserStreak,
  recalculateLevel,
  applyGamificationRewards,
};
