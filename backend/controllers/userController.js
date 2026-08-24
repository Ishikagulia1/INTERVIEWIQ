import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';
import { cascadeDeleteUser } from '../services/userService.js';

// @desc    Get the authenticated user's full profile
// @route   GET /api/v1/users/profile
// @access  Private
export const getMyProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('resume', 'atsScore version updatedAt')
    .populate('gamification.badges', 'name description icon rarity');

  return res.status(200).json(new ApiResponse(200, { user: user.toSafeObject() }, 'Profile fetched successfully.'));
});

// @desc    Update editable profile fields (name, bio, socials, target role/companies)
// @route   PUT /api/v1/users/profile
// @access  Private
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, profile } = req.body;

  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (profile) {
    user.profile = { ...user.profile.toObject(), ...profile };
  }

  await user.save({ validateBeforeSave: true });

  return res.status(200).json(new ApiResponse(200, { user: user.toSafeObject() }, 'Profile updated successfully.'));
});

// @desc    Upload/replace the user's avatar image
// @route   POST /api/v1/users/avatar
// @access  Private
export const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('Please upload an image file.');
  }

  const user = await User.findById(req.user._id);

  if (user.avatar?.publicId) {
    await deleteFromCloudinary(user.avatar.publicId, 'image');
  }

  const result = await uploadToCloudinary(req.file.buffer, {
    folder: 'interviewiq/avatars',
    public_id: String(user._id),
  });

  user.avatar = { url: result.secure_url, publicId: result.public_id };
  await user.save({ validateBeforeSave: false });

  return res.status(200).json(new ApiResponse(200, { avatar: user.avatar }, 'Avatar updated successfully.'));
});

// @desc    Remove the user's avatar
// @route   DELETE /api/v1/users/avatar
// @access  Private
export const removeAvatar = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user.avatar?.publicId) {
    await deleteFromCloudinary(user.avatar.publicId, 'image');
  }

  user.avatar = { url: '', publicId: '' };
  await user.save({ validateBeforeSave: false });

  return res.status(200).json(new ApiResponse(200, null, 'Avatar removed successfully.'));
});

// @desc    Update user preferences (dark mode, notification settings)
// @route   PATCH /api/v1/users/preferences
// @access  Private
export const updatePreferences = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  user.preferences = { ...user.preferences.toObject(), ...req.body };
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, { preferences: user.preferences }, 'Preferences updated successfully.'));
});

// @desc    Permanently delete the authenticated user's account and all
//          associated data (resumes, interviews, notifications, achievements,
//          analytics). This is irreversible.
// @route   DELETE /api/v1/users/account
// @access  Private
export const deleteAccount = asyncHandler(async (req, res) => {
  await cascadeDeleteUser(req.user._id, req.user);

  res.clearCookie('refreshToken', { path: '/api/v1/auth' });

  return res.status(200).json(new ApiResponse(200, null, 'Your account and all associated data have been deleted.'));
});
