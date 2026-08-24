import User from '../models/User.js';
import Interview from '../models/Interview.js';
import Company from '../models/Company.js';
import Question from '../models/Question.js';
import Resume from '../models/Resume.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { cascadeDeleteUser } from '../services/userService.js';

// @desc    Get platform-wide dashboard stats
// @route   GET /api/v1/admin/dashboard
// @access  Private/Admin
export const getAdminDashboard = asyncHandler(async (req, res) => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    totalUsers,
    totalAdmins,
    blockedUsers,
    newUsersThisWeek,
    totalInterviews,
    interviewsCompletedToday,
    totalCompanies,
    totalQuestions,
    totalResumes,
    avgAtsAgg,
    topCompanies,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'admin' }),
    User.countDocuments({ isBlocked: true }),
    User.countDocuments({ role: 'student', createdAt: { $gte: sevenDaysAgo } }),
    Interview.countDocuments(),
    Interview.countDocuments({ status: 'completed', completedAt: { $gte: startOfToday } }),
    Company.countDocuments({ isActive: true }),
    Question.countDocuments({ isActive: true }),
    Resume.countDocuments(),
    Resume.aggregate([{ $match: { isActive: true } }, { $group: { _id: null, avg: { $avg: '$atsScore' } } }]),
    Company.find({ isActive: true }).sort({ popularityScore: -1 }).limit(5).select('name slug popularityScore totalMockInterviews'),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        users: { total: totalUsers, admins: totalAdmins, blocked: blockedUsers, newThisWeek: newUsersThisWeek },
        interviews: { total: totalInterviews, completedToday: interviewsCompletedToday },
        companies: { total: totalCompanies, top: topCompanies },
        questions: { total: totalQuestions },
        resumes: { total: totalResumes, averageAtsScore: Number((avgAtsAgg[0]?.avg || 0).toFixed(1)) },
      },
      'Admin dashboard fetched successfully.'
    )
  );
});

// @desc    List/search all users (admin)
// @route   GET /api/v1/admin/users
// @access  Private/Admin
export const getAllUsers = asyncHandler(async (req, res) => {
  const { search, role, isBlocked, page, limit } = req.query;

  const filter = {};
  if (search) {
    filter.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
  }
  if (role) filter.role = role;
  if (typeof isBlocked === 'boolean') filter.isBlocked = isBlocked;

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('name email role avatar isBlocked isEmailVerified gamification.xp gamification.totalInterviews createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      { users, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } },
      'Users fetched successfully.'
    )
  );
});

// @desc    Block a user (prevents login/API access)
// @route   PATCH /api/v1/admin/users/:id/block
// @access  Private/Admin
export const blockUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) {
    throw ApiError.badRequest('You cannot block your own account.');
  }

  const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: true }, { new: true });
  if (!user) throw ApiError.notFound('User not found.');

  return res.status(200).json(new ApiResponse(200, { user: user.toSafeObject() }, 'User blocked successfully.'));
});

// @desc    Unblock a user
// @route   PATCH /api/v1/admin/users/:id/unblock
// @access  Private/Admin
export const unblockUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: false }, { new: true });
  if (!user) throw ApiError.notFound('User not found.');

  return res.status(200).json(new ApiResponse(200, { user: user.toSafeObject() }, 'User unblocked successfully.'));
});

// @desc    Permanently delete a user and all their data (admin action)
// @route   DELETE /api/v1/admin/users/:id
// @access  Private/Admin
export const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) {
    throw ApiError.badRequest('You cannot delete your own admin account from here.');
  }

  const user = await User.findById(req.params.id).select('avatar');
  if (!user) throw ApiError.notFound('User not found.');

  await cascadeDeleteUser(req.params.id, user);

  return res.status(200).json(new ApiResponse(200, null, 'User and all associated data deleted successfully.'));
});

// @desc    List all questions (admin - includes inactive/all categories)
// @route   GET /api/v1/admin/questions
// @access  Private/Admin
export const getAllQuestions = asyncHandler(async (req, res) => {
  const { search, category, difficulty, company, page, limit } = req.query;

  const filter = {};
  if (search) filter.text = { $regex: search, $options: 'i' };
  if (category) filter.category = category;
  if (difficulty) filter.difficulty = difficulty;
  if (company) filter.company = company;

  const skip = (page - 1) * limit;

  const [questions, total] = await Promise.all([
    Question.find(filter)
      .populate('company', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Question.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      { questions, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } },
      'Questions fetched successfully.'
    )
  );
});

// @desc    Create a new question
// @route   POST /api/v1/admin/questions
// @access  Private/Admin
export const createQuestion = asyncHandler(async (req, res) => {
  const question = await Question.create({ ...req.body, createdBy: req.user._id });
  return res.status(201).json(new ApiResponse(201, { question }, 'Question created successfully.'));
});

// @desc    Update a question
// @route   PUT /api/v1/admin/questions/:id
// @access  Private/Admin
export const updateQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!question) throw ApiError.notFound('Question not found.');

  return res.status(200).json(new ApiResponse(200, { question }, 'Question updated successfully.'));
});

// @desc    Delete (deactivate) a question
// @route   DELETE /api/v1/admin/questions/:id
// @access  Private/Admin
export const deleteQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id);
  if (!question) throw ApiError.notFound('Question not found.');

  await question.deleteOne();

  return res.status(200).json(new ApiResponse(200, null, 'Question deleted successfully.'));
});

// @desc    Platform-wide reports - signups & completed interviews over the
//          last 30 days, for the admin analytics charts
// @route   GET /api/v1/admin/reports
// @access  Private/Admin
export const getPlatformReports = asyncHandler(async (req, res) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const [signupsByDay, interviewsByDay] = await Promise.all([
    User.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo }, role: 'student' } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' }, day: { $dayOfMonth: '$createdAt' } },
          date: { $first: '$createdAt' },
          count: { $sum: 1 },
        },
      },
      { $sort: { date: 1 } },
    ]),
    Interview.aggregate([
      { $match: { status: 'completed', completedAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { year: { $year: '$completedAt' }, month: { $month: '$completedAt' }, day: { $dayOfMonth: '$completedAt' } },
          date: { $first: '$completedAt' },
          count: { $sum: 1 },
          averageScore: { $avg: '$summary.overallScore' },
        },
      },
      { $sort: { date: 1 } },
    ]),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        signupsByDay: signupsByDay.map((d) => ({ date: d.date, count: d.count })),
        interviewsByDay: interviewsByDay.map((d) => ({
          date: d.date,
          count: d.count,
          averageScore: Number((d.averageScore || 0).toFixed(2)),
        })),
      },
      'Platform reports fetched successfully.'
    )
  );
});
