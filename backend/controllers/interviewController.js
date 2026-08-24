import Interview from '../models/Interview.js';
import Company from '../models/Company.js';
import Question from '../models/Question.js';
import Notification from '../models/Notification.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadToCloudinary } from '../config/cloudinary.js';
import { evaluateResponse, generateInterviewSummary } from '../services/geminiService.js';
import {
  selectQuestionsForInterview,
  calculateXpReward,
  applyGamificationRewards,
} from '../services/interviewService.js';
import { recordInterviewAnalytics, recordXpEarned } from '../services/analyticsService.js';
import { checkAndAwardBadges } from '../services/badgeService.js';
import { emitToUser } from '../sockets/socketHandler.js';

// @desc    Start a new mock interview session
// @route   POST /api/v1/interviews/start
// @access  Private
export const startInterview = asyncHandler(async (req, res) => {
  const { type, companySlug, topic, numQuestions } = req.body;

  let company = null;
  if (type === 'Company-Specific') {
    company = await Company.findOne({ slug: companySlug, isActive: true });
    if (!company) {
      throw ApiError.notFound('Company not found.');
    }
  }

  const questions = await selectQuestionsForInterview({
    type,
    companyId: company?._id,
    topic,
    numQuestions,
  });

  if (questions.length === 0) {
    throw ApiError.notFound('No questions are available for the selected criteria yet.');
  }

  const interview = await Interview.create({
    user: req.user._id,
    type,
    company: company?._id || null,
    title: company ? `${company.name} Mock Interview` : `${type} Mock Interview`,
    totalQuestions: questions.length,
    responses: [],
    status: 'in-progress',
  });

  if (company) {
    company.totalMockInterviews += 1;
    company.popularityScore += 1;
    await company.save();
  }

  return res.status(201).json(
    new ApiResponse(
      201,
      {
        interview,
        questions: questions.map((q) => ({
          _id: q._id,
          text: q.text,
          category: q.category,
          topic: q.topic,
          difficulty: q.difficulty,
          expectedDurationSeconds: q.expectedDurationSeconds,
        })),
      },
      'Interview session started.'
    )
  );
});

// @desc    Get a single interview session (must belong to the requester)
// @route   GET /api/v1/interviews/:id
// @access  Private
export const getInterviewById = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id }).populate(
    'company',
    'name slug logo'
  );

  if (!interview) {
    throw ApiError.notFound('Interview session not found.');
  }

  return res.status(200).json(new ApiResponse(200, { interview }, 'Interview fetched successfully.'));
});

// @desc    Submit a voice/text answer for a question in an active interview
// @route   POST /api/v1/interviews/:id/answer/:questionId
// @access  Private
export const submitAnswer = asyncHandler(async (req, res) => {
  const { transcript, durationSeconds } = req.body;

  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
  if (!interview) {
    throw ApiError.notFound('Interview session not found.');
  }
  if (interview.status !== 'in-progress') {
    throw ApiError.badRequest('This interview session has already ended.');
  }

  const question = await Question.findById(req.params.questionId);
  if (!question) {
    throw ApiError.notFound('Question not found.');
  }

  let audioUrl = '';
  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, {
      folder: `interviewiq/interviews/${interview._id}`,
      resource_type: 'video', // Cloudinary treats audio under the video resource type
    });
    audioUrl = result.secure_url;
  }

  const evaluation = await evaluateResponse({
    questionText: question.text,
    category: question.category,
    topic: question.topic,
    transcript,
    expectedDurationSeconds: question.expectedDurationSeconds,
    actualDurationSeconds: durationSeconds,
  });

  interview.responses.push({
    question: question._id,
    questionText: question.text,
    transcript,
    audioUrl,
    durationSeconds,
    wasSkipped: false,
    evaluation,
  });
  interview.questionsAttempted += 1;
  await interview.save();

  question.usageCount += 1;
  await question.save();

  const savedResponse = interview.responses[interview.responses.length - 1];

  return res
    .status(200)
    .json(new ApiResponse(200, { response: savedResponse }, 'Answer evaluated successfully.'));
});

// @desc    Skip a question in an active interview (recorded, not scored)
// @route   POST /api/v1/interviews/:id/skip/:questionId
// @access  Private
export const skipQuestion = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
  if (!interview) {
    throw ApiError.notFound('Interview session not found.');
  }
  if (interview.status !== 'in-progress') {
    throw ApiError.badRequest('This interview session has already ended.');
  }

  const question = await Question.findById(req.params.questionId);
  if (!question) {
    throw ApiError.notFound('Question not found.');
  }

  interview.responses.push({
    question: question._id,
    questionText: question.text,
    transcript: '',
    audioUrl: '',
    durationSeconds: 0,
    wasSkipped: true,
    evaluation: {},
  });
  interview.questionsAttempted += 1;
  await interview.save();

  return res.status(200).json(new ApiResponse(200, null, 'Question skipped.'));
});

const average = (values) => {
  const filtered = values.filter((v) => typeof v === 'number' && !Number.isNaN(v));
  if (filtered.length === 0) return 0;
  return Number((filtered.reduce((a, b) => a + b, 0) / filtered.length).toFixed(2));
};

// @desc    Complete an interview - computes summary, awards XP, updates streak
// @route   POST /api/v1/interviews/:id/complete
// @access  Private
export const completeInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id }).populate(
    'company',
    'name'
  );
  if (!interview) {
    throw ApiError.notFound('Interview session not found.');
  }
  if (interview.status === 'completed') {
    throw ApiError.badRequest('This interview has already been completed.');
  }

  const answered = interview.responses.filter((r) => !r.wasSkipped);

  const summaryScores = {
    averageCommunicationScore: average(answered.map((r) => r.evaluation.communicationScore)),
    averageTechnicalScore: average(answered.map((r) => r.evaluation.technicalScore)),
    averageGrammarScore: average(answered.map((r) => r.evaluation.grammarScore)),
    averageConfidenceScore: average(answered.map((r) => r.evaluation.confidenceScore)),
    averageProfessionalismScore: average(answered.map((r) => r.evaluation.professionalismScore)),
    averageStarMethodScore: average(answered.map((r) => r.evaluation.starMethodScore)),
    overallScore: average(answered.map((r) => r.evaluation.overallRating)),
  };

  const aiSummary = await generateInterviewSummary({
    interviewType: interview.type,
    companyName: interview.company?.name,
    responses: interview.responses,
  });

  interview.summary = { ...summaryScores, ...aiSummary };
  interview.status = 'completed';
  interview.completedAt = new Date();
  interview.durationSeconds = interview.responses.reduce((sum, r) => sum + (r.durationSeconds || 0), 0);
  await interview.save();

  const xpEarned = calculateXpReward(summaryScores.overallScore);
  applyGamificationRewards(req.user, { xpEarned });
  req.user.gamification.totalQuestionsAttempted += interview.questionsAttempted;
  await req.user.save({ validateBeforeSave: false });

  await recordInterviewAnalytics(interview);
  await recordXpEarned(req.user._id, xpEarned);

  const io = req.app.get('io');
  const newlyUnlockedBadges = await checkAndAwardBadges(req.user, io);

  const notification = await Notification.create({
    user: req.user._id,
    type: 'interview_feedback_ready',
    title: 'Your interview feedback is ready',
    message: `You scored ${summaryScores.overallScore}/10 overall on "${interview.title}". View the full breakdown now.`,
    link: `/interviews/${interview._id}`,
  });

  emitToUser(io, req.user._id, 'notification:new', notification);
  emitToUser(io, req.user._id, 'gamification:update', {
    xp: req.user.gamification.xp,
    level: req.user.gamification.level,
    currentStreak: req.user.gamification.currentStreak,
    xpEarned,
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        interview,
        gamification: {
          xpEarned,
          totalXp: req.user.gamification.xp,
          level: req.user.gamification.level,
          currentStreak: req.user.gamification.currentStreak,
          newlyUnlockedBadges,
        },
      },
      'Interview completed successfully.'
    )
  );
});

// @desc    Abandon an in-progress interview
// @route   POST /api/v1/interviews/:id/abandon
// @access  Private
export const abandonInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
  if (!interview) {
    throw ApiError.notFound('Interview session not found.');
  }
  if (interview.status !== 'in-progress') {
    throw ApiError.badRequest('This interview session has already ended.');
  }

  interview.status = 'abandoned';
  await interview.save();

  return res.status(200).json(new ApiResponse(200, null, 'Interview abandoned.'));
});

// @desc    Get the authenticated user's interview history (paginated)
// @route   GET /api/v1/interviews
// @access  Private
export const getMyInterviews = asyncHandler(async (req, res) => {
  const { status, type, page, limit } = req.query;

  const filter = { user: req.user._id };
  if (status) filter.status = status;
  if (type) filter.type = type;

  const skip = (page - 1) * limit;

  const [interviews, total] = await Promise.all([
    Interview.find(filter)
      .select('-responses.evaluation.followUpQuestions')
      .populate('company', 'name slug logo')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Interview.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      { interviews, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } },
      'Interview history fetched successfully.'
    )
  );
});

// @desc    Get (or create if missing) today's daily challenge question
// @route   GET /api/v1/interviews/daily-challenge
// @access  Private
export const getDailyChallenge = asyncHandler(async (req, res) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  let question = await Question.findOne({
    isDailyChallenge: true,
    dailyChallengeDate: { $gte: startOfDay, $lte: endOfDay },
    isActive: true,
  });

  if (!question) {
    const [randomQuestion] = await Question.aggregate([
      { $match: { isActive: true, isDailyChallenge: false } },
      { $sample: { size: 1 } },
    ]);

    if (randomQuestion) {
      question = await Question.findByIdAndUpdate(
        randomQuestion._id,
        { isDailyChallenge: true, dailyChallengeDate: startOfDay },
        { new: true }
      );
    }
  }

  if (!question) {
    throw ApiError.notFound('No daily challenge question is available yet.');
  }

  const alreadyAttemptedToday = await Interview.exists({
    user: req.user._id,
    'responses.question': question._id,
    createdAt: { $gte: startOfDay, $lte: endOfDay },
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      { question, alreadyAttemptedToday: Boolean(alreadyAttemptedToday) },
      'Daily challenge fetched successfully.'
    )
  );
});
