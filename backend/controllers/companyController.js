import Company from '../models/Company.js';
import Question from '../models/Question.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import slugify from '../utils/slugify.js';
import { deleteFromCloudinary, uploadToCloudinary } from '../config/cloudinary.js';

// @desc    List/search/filter companies (public)
// @route   GET /api/v1/companies
// @access  Public
export const getAllCompanies = asyncHandler(async (req, res) => {
  const { search, difficulty, tag, sort, page, limit } = req.query;

  const filter = { isActive: true };

  if (search) {
    filter.$text = { $search: search };
  }
  if (difficulty) {
    filter.difficulty = difficulty;
  }
  if (tag) {
    filter.tags = tag;
  }

  const sortMap = {
    popular: { popularityScore: -1 },
    name: { name: 1 },
    newest: { createdAt: -1 },
  };

  const skip = (page - 1) * limit;

  const [companies, total] = await Promise.all([
    Company.find(filter)
      .select('-hiringProcess.rounds -recommendedPreparation')
      .sort(sortMap[sort] || sortMap.popular)
      .skip(skip)
      .limit(limit),
    Company.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        companies,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
      'Companies fetched successfully.'
    )
  );
});

// @desc    Get single company by slug with full details
// @route   GET /api/v1/companies/:slug
// @access  Public
export const getCompanyBySlug = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ slug: req.params.slug, isActive: true });

  if (!company) {
    throw ApiError.notFound('Company not found.');
  }

  return res.status(200).json(new ApiResponse(200, { company }, 'Company fetched successfully.'));
});

// @desc    Get question bank for a specific company (paginated by difficulty/topic)
// @route   GET /api/v1/companies/:slug/questions
// @access  Public
export const getCompanyQuestions = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ slug: req.params.slug, isActive: true });

  if (!company) {
    throw ApiError.notFound('Company not found.');
  }

  const { difficulty, topic, category } = req.query;
  const filter = { company: company._id, isActive: true };
  if (difficulty) filter.difficulty = difficulty;
  if (topic) filter.topic = topic;
  if (category) filter.category = category;

  const questions = await Question.find(filter).sort({ createdAt: -1 }).limit(100);

  return res.status(200).json(
    new ApiResponse(
      200,
      { company: { id: company._id, name: company.name, slug: company.slug }, questions },
      'Company questions fetched successfully.'
    )
  );
});

// @desc    Create a new company (admin only)
// @route   POST /api/v1/companies
// @access  Private/Admin
export const createCompany = asyncHandler(async (req, res) => {
  const slug = slugify(req.body.name);

  const existing = await Company.findOne({ $or: [{ name: req.body.name }, { slug }] });
  if (existing) {
    throw ApiError.conflict('A company with this name already exists.');
  }

  let logo = { url: '', publicId: '' };
  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, {
      folder: 'interviewiq/companies',
      public_id: slug,
    });
    logo = { url: result.secure_url, publicId: result.public_id };
  }

  const company = await Company.create({ ...req.body, slug, logo });

  return res.status(201).json(new ApiResponse(201, { company }, 'Company created successfully.'));
});

// @desc    Update an existing company (admin only)
// @route   PUT /api/v1/companies/:id
// @access  Private/Admin
export const updateCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw ApiError.notFound('Company not found.');
  }

  if (req.body.name && req.body.name !== company.name) {
    const newSlug = slugify(req.body.name);
    const slugTaken = await Company.findOne({ slug: newSlug, _id: { $ne: company._id } });
    if (slugTaken) {
      throw ApiError.conflict('A company with this name already exists.');
    }
    company.slug = newSlug;
  }

  if (req.file) {
    if (company.logo?.publicId) {
      await deleteFromCloudinary(company.logo.publicId, 'image');
    }
    const result = await uploadToCloudinary(req.file.buffer, {
      folder: 'interviewiq/companies',
      public_id: company.slug,
    });
    company.logo = { url: result.secure_url, publicId: result.public_id };
  }

  Object.assign(company, req.body);
  await company.save();

  return res.status(200).json(new ApiResponse(200, { company }, 'Company updated successfully.'));
});

// @desc    Delete a company (admin only)
// @route   DELETE /api/v1/companies/:id
// @access  Private/Admin
export const deleteCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw ApiError.notFound('Company not found.');
  }

  if (company.logo?.publicId) {
    await deleteFromCloudinary(company.logo.publicId, 'image');
  }

  await Question.updateMany({ company: company._id }, { $set: { isActive: false } });
  await company.deleteOne();

  return res.status(200).json(new ApiResponse(200, null, 'Company deleted successfully.'));
});

// @desc    Get list of distinct tags/topics used across companies (for filter UI)
// @route   GET /api/v1/companies/meta/tags
// @access  Public
export const getCompanyTags = asyncHandler(async (req, res) => {
  const tags = await Company.distinct('tags', { isActive: true });
  return res.status(200).json(new ApiResponse(200, { tags }, 'Company tags fetched successfully.'));
});
