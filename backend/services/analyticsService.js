import Analytics from '../models/Analytics.js';
import Interview from '../models/Interview.js';

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

/**
 * Records/updates today's Analytics document for a user based on a
 * just-completed interview. Maintains running averages for scores and
 * merges per-topic / per-company performance arrays.
 */
export const recordInterviewAnalytics = async (interview) => {
  const date = startOfToday();

  let analytics = await Analytics.findOne({ user: interview.user, date });
  if (!analytics) {
    analytics = new Analytics({ user: interview.user, date });
  }

  const skippedCount = interview.responses.filter((r) => r.wasSkipped).length;
  const overallScore = interview.summary?.overallScore || 0;

  const prevTotal = analytics.averageOverallScore * analytics.interviewsCompleted;
  analytics.interviewsCompleted += 1;
  analytics.questionsAttempted += interview.questionsAttempted;
  analytics.questionsSkipped += skippedCount;
  analytics.totalPracticeSeconds += interview.durationSeconds || 0;
  analytics.averageOverallScore = Number(
    ((prevTotal + overallScore) / analytics.interviewsCompleted).toFixed(2)
  );

  // Merge topic performance using the interview's derived weak/strong topics
  // as signal, scored against this interview's overall score.
  const touchedTopics = new Set([...(interview.summary?.weakTopics || []), ...(interview.summary?.strongTopics || [])]);
  touchedTopics.forEach((topic) => {
    const existing = analytics.topicScores.find((t) => t.topic === topic);
    if (existing) {
      const prevSum = existing.score * existing.attempts;
      existing.attempts += 1;
      existing.score = Number(((prevSum + overallScore) / existing.attempts).toFixed(2));
    } else {
      analytics.topicScores.push({ topic, score: overallScore, attempts: 1 });
    }
  });

  if (interview.company) {
    const existingCompany = analytics.companyScores.find(
      (c) => String(c.company) === String(interview.company)
    );
    if (existingCompany) {
      const prevSum = existingCompany.score * existingCompany.attempts;
      existingCompany.attempts += 1;
      existingCompany.score = Number(((prevSum + overallScore) / existingCompany.attempts).toFixed(2));
    } else {
      analytics.companyScores.push({ company: interview.company, score: overallScore, attempts: 1 });
    }
  }

  await analytics.save();
  return analytics;
};

/**
 * Adds XP earned to today's analytics record (call after gamification
 * rewards are calculated).
 */
export const recordXpEarned = async (userId, xpEarned) => {
  const date = startOfToday();
  await Analytics.findOneAndUpdate(
    { user: userId, date },
    { $inc: { xpEarned } },
    { upsert: true, new: true }
  );
};

/**
 * Returns time-series progress data for the dashboard line chart.
 * period: 'daily' | 'weekly' | 'monthly'
 */
export const getProgressSeries = async (userId, period = 'daily', days = 30) => {
  const since = new Date();
  since.setDate(since.getDate() - days);
  since.setHours(0, 0, 0, 0);

  const groupIdMap = {
    daily: { year: { $year: '$date' }, month: { $month: '$date' }, day: { $dayOfMonth: '$date' } },
    weekly: { year: { $isoWeekYear: '$date' }, week: { $isoWeek: '$date' } },
    monthly: { year: { $year: '$date' }, month: { $month: '$date' } },
  };

  const results = await Analytics.aggregate([
    { $match: { user: userId, date: { $gte: since } } },
    { $sort: { date: 1 } },
    {
      $group: {
        _id: groupIdMap[period] || groupIdMap.daily,
        date: { $first: '$date' },
        interviewsCompleted: { $sum: '$interviewsCompleted' },
        questionsAttempted: { $sum: '$questionsAttempted' },
        questionsSkipped: { $sum: '$questionsSkipped' },
        totalPracticeSeconds: { $sum: '$totalPracticeSeconds' },
        averageOverallScore: { $avg: '$averageOverallScore' },
        xpEarned: { $sum: '$xpEarned' },
      },
    },
    { $sort: { date: 1 } },
  ]);

  return results.map((r) => ({
    date: r.date,
    interviewsCompleted: r.interviewsCompleted,
    questionsAttempted: r.questionsAttempted,
    questionsSkipped: r.questionsSkipped,
    totalPracticeSeconds: r.totalPracticeSeconds,
    averageOverallScore: Number((r.averageOverallScore || 0).toFixed(2)),
    xpEarned: r.xpEarned,
  }));
};

/**
 * Aggregates topic performance across all of a user's analytics records
 * for the radar chart.
 */
export const getTopicPerformance = async (userId) => {
  const results = await Analytics.aggregate([
    { $match: { user: userId } },
    { $unwind: '$topicScores' },
    {
      $group: {
        _id: '$topicScores.topic',
        averageScore: { $avg: '$topicScores.score' },
        totalAttempts: { $sum: '$topicScores.attempts' },
      },
    },
    { $sort: { averageScore: -1 } },
  ]);

  return results.map((r) => ({
    topic: r._id,
    averageScore: Number(r.averageScore.toFixed(2)),
    totalAttempts: r.totalAttempts,
  }));
};

/**
 * Aggregates company-specific performance across all of a user's
 * analytics records, populated with company name/logo for display.
 */
export const getCompanyPerformance = async (userId) => {
  const results = await Analytics.aggregate([
    { $match: { user: userId } },
    { $unwind: '$companyScores' },
    {
      $group: {
        _id: '$companyScores.company',
        averageScore: { $avg: '$companyScores.score' },
        totalAttempts: { $sum: '$companyScores.attempts' },
      },
    },
    {
      $lookup: {
        from: 'companies',
        localField: '_id',
        foreignField: '_id',
        as: 'company',
      },
    },
    { $unwind: '$company' },
    {
      $project: {
        _id: 0,
        company: { _id: '$company._id', name: '$company.name', slug: '$company.slug', logo: '$company.logo' },
        averageScore: { $round: ['$averageScore', 2] },
        totalAttempts: 1,
      },
    },
    { $sort: { averageScore: -1 } },
  ]);

  return results;
};

/**
 * Returns the weakest topics for a user (lowest average score),
 * used to power the "Recommended Practice" dashboard section.
 */
export const getWeakTopics = async (userId, limit = 5) => {
  const topics = await getTopicPerformance(userId);
  return topics.sort((a, b) => a.averageScore - b.averageScore).slice(0, limit);
};

export const getRecentInterviews = async (userId, limit = 5) =>
  Interview.find({ user: userId, status: 'completed' })
    .populate('company', 'name slug logo')
    .sort({ completedAt: -1 })
    .limit(limit)
    .select('title type company summary.overallScore completedAt durationSeconds');

export default {
  recordInterviewAnalytics,
  recordXpEarned,
  getProgressSeries,
  getTopicPerformance,
  getCompanyPerformance,
  getWeakTopics,
  getRecentInterviews,
};
