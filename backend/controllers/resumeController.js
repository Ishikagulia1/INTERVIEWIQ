import User from '../models/User.js';
import Resume from '../models/Resume.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';
import { extractTextFromPdf } from '../services/resumeParserService.js';
import { generateResumeAnalysis } from '../services/geminiService.js';
import { checkAndAwardBadges } from '../services/badgeService.js';
import Notification from '../models/Notification.js';
import { emitToUser } from '../sockets/socketHandler.js';

// @desc    Upload a resume PDF, parse it, and generate AI ATS analysis
// @route   POST /api/v1/resume/upload
// @access  Private
export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('Please upload a resume PDF file.');
  }

  const { targetRole } = req.body;

  const rawText = await extractTextFromPdf(req.file.buffer);

  const uploadResult = await uploadToCloudinary(req.file.buffer, {
    folder: `interviewiq/resumes/${req.user._id}`,
    resource_type: 'raw',
  });

  const analysis = await generateResumeAnalysis({ rawText, targetRole });

  const previousResume = await Resume.findOne({ user: req.user._id, isActive: true }).sort({
    version: -1,
  });

  if (previousResume) {
    previousResume.isActive = false;
    await previousResume.save();
  }

  const resume = await Resume.create({
    user: req.user._id,
    fileUrl: uploadResult.secure_url,
    filePublicId: uploadResult.public_id,
    fileName: req.file.originalname,
    rawText: rawText.slice(0, 20000),
    parsedData: {
      name: analysis.name || '',
      email: analysis.email || '',
      phone: analysis.phone || '',
      skills: Array.isArray(analysis.skills) ? analysis.skills : [],
      projects: Array.isArray(analysis.projects) ? analysis.projects : [],
      experience: Array.isArray(analysis.experience) ? analysis.experience : [],
      education: Array.isArray(analysis.education) ? analysis.education : [],
      certifications: Array.isArray(analysis.certifications) ? analysis.certifications : [],
    },
    atsScore: Math.max(0, Math.min(100, Number(analysis.atsScore) || 0)),
    missingSkills: Array.isArray(analysis.missingSkills) ? analysis.missingSkills : [],
    suggestions: Array.isArray(analysis.suggestions) ? analysis.suggestions : [],
    targetRole,
    version: previousResume ? previousResume.version + 1 : 1,
    isActive: true,
  });

  await User.findByIdAndUpdate(req.user._id, { resume: resume._id });

  const notification = await Notification.create({
    user: req.user._id,
    type: 'resume_analysis_ready',
    title: 'Your resume analysis is ready',
    message: `Your resume scored ${resume.atsScore}/100 on our ATS check. See the full breakdown and suggestions.`,
    link: `/resume/${resume._id}`,
  });

  const io = req.app.get('io');
  emitToUser(io, req.user._id, 'notification:new', notification);

  await checkAndAwardBadges(req.user, io);

  return res.status(201).json(new ApiResponse(201, { resume }, 'Resume uploaded and analyzed successfully.'));
});

// @desc    Get the user's current active (latest) resume
// @route   GET /api/v1/resume/latest
// @access  Private
export const getLatestResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ user: req.user._id, isActive: true }).sort({ version: -1 });

  if (!resume) {
    throw ApiError.notFound('No resume has been uploaded yet.');
  }

  return res.status(200).json(new ApiResponse(200, { resume }, 'Latest resume fetched successfully.'));
});

// @desc    List all resume versions uploaded by the user (paginated)
// @route   GET /api/v1/resume
// @access  Private
export const getMyResumes = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const skip = (page - 1) * limit;

  const [resumes, total] = await Promise.all([
    Resume.find({ user: req.user._id })
      .select('-rawText')
      .sort({ version: -1 })
      .skip(skip)
      .limit(limit),
    Resume.countDocuments({ user: req.user._id }),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      { resumes, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } },
      'Resume history fetched successfully.'
    )
  );
});

// @desc    Get a single resume by id (must belong to the requester)
// @route   GET /api/v1/resume/:id
// @access  Private
export const getResumeById = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });

  if (!resume) {
    throw ApiError.notFound('Resume not found.');
  }

  return res.status(200).json(new ApiResponse(200, { resume }, 'Resume fetched successfully.'));
});

// @desc    Delete a resume version
// @route   DELETE /api/v1/resume/:id
// @access  Private
export const deleteResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });

  if (!resume) {
    throw ApiError.notFound('Resume not found.');
  }

  await deleteFromCloudinary(resume.filePublicId, 'raw');
  await resume.deleteOne();

  if (resume.isActive) {
    const nextLatest = await Resume.findOne({ user: req.user._id }).sort({ version: -1 });
    await User.findByIdAndUpdate(req.user._id, { resume: nextLatest ? nextLatest._id : null });
    if (nextLatest) {
      nextLatest.isActive = true;
      await nextLatest.save();
    }
  }

  return res.status(200).json(new ApiResponse(200, null, 'Resume deleted successfully.'));
});
