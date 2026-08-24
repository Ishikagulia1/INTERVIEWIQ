import crypto from 'crypto';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  refreshTokenCookieOptions,
} from '../utils/generateTokens.js';
import { sendVerificationEmail, sendPasswordResetEmail } from '../services/emailService.js';
import { verifyGoogleToken } from '../services/googleAuthService.js';
import { env } from '../config/env.js';

const sendAuthResponse = (res, statusCode, user, message) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  res.cookie('refreshToken', refreshToken, refreshTokenCookieOptions);

  return res.status(statusCode).json(
    new ApiResponse(
      statusCode,
      {
        user: user.toSafeObject(),
        accessToken,
      },
      message
    )
  );
};

// @desc    Register a new user
// @route   POST /api/v1/auth/signup
// @access  Public
export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw ApiError.conflict('An account with this email already exists.');
  }

  const user = await User.create({ name, email, password, authProvider: 'local' });

  const verifyToken = user.generateEmailVerificationToken();
  await user.save({ validateBeforeSave: false });

  const verifyUrl = `${env.CLIENT_URL}/verify-email?token=${verifyToken}`;
  try {
    await sendVerificationEmail(user.email, user.name, verifyUrl);
  } catch (err) {
    // Non-fatal: user can request resend later. Signup should still succeed.
  }

  return sendAuthResponse(res, 201, user, 'Account created successfully. Please check your email to verify your account.');
});

// @desc    Verify email address
// @route   POST /api/v1/auth/verify-email
// @access  Public
export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpiry: { $gt: Date.now() },
  });

  if (!user) {
    throw ApiError.badRequest('Verification link is invalid or has expired.');
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpiry = undefined;
  await user.save({ validateBeforeSave: false });

  return res.status(200).json(new ApiResponse(200, null, 'Email verified successfully.'));
});

// @desc    Login with email & password
// @route   POST /api/v1/auth/login
// @access  Public
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');

  if (!user || user.authProvider !== 'local') {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  if (user.isBlocked) {
    throw ApiError.forbidden('Your account has been blocked. Please contact support.');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  return sendAuthResponse(res, 200, user, 'Logged in successfully.');
});

// @desc    Login or signup via Google OAuth
// @route   POST /api/v1/auth/google
// @access  Public
export const googleAuth = asyncHandler(async (req, res) => {
  const { idToken } = req.body;

  const profile = await verifyGoogleToken(idToken);

  let user = await User.findOne({ email: profile.email });

  if (user) {
    if (user.authProvider !== 'google') {
      user.authProvider = 'google';
      user.googleId = profile.googleId;
    }
    if (!user.avatar?.url && profile.picture) {
      user.avatar = { url: profile.picture, publicId: '' };
    }
    user.isEmailVerified = true;
    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });
  } else {
    user = await User.create({
      name: profile.name,
      email: profile.email,
      authProvider: 'google',
      googleId: profile.googleId,
      isEmailVerified: true,
      avatar: { url: profile.picture, publicId: '' },
      lastLoginAt: new Date(),
    });
  }

  return sendAuthResponse(res, 200, user, 'Logged in with Google successfully.');
});

// @desc    Refresh access token using refresh token cookie
// @route   POST /api/v1/auth/refresh
// @access  Public (requires valid refresh token cookie)
export const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken;

  if (!incomingRefreshToken) {
    throw ApiError.unauthorized('No refresh token provided. Please log in again.');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(incomingRefreshToken);
  } catch (err) {
    throw ApiError.unauthorized('Refresh token is invalid or expired. Please log in again.');
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw ApiError.unauthorized('User no longer exists.');
  }

  if (user.isBlocked) {
    throw ApiError.forbidden('Your account has been blocked.');
  }

  if ((user.tokenVersion || 0) !== (decoded.tokenVersion || 0)) {
    throw ApiError.unauthorized('Refresh token has been revoked. Please log in again.');
  }

  const accessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);
  res.cookie('refreshToken', newRefreshToken, refreshTokenCookieOptions);

  return res
    .status(200)
    .json(new ApiResponse(200, { accessToken }, 'Access token refreshed.'));
});

// @desc    Logout - clears refresh token cookie and bumps tokenVersion
// @route   POST /api/v1/auth/logout
// @access  Private
export const logout = asyncHandler(async (req, res) => {
  if (req.user) {
    req.user.tokenVersion = (req.user.tokenVersion || 0) + 1;
    await req.user.save({ validateBeforeSave: false });
  }

  res.clearCookie('refreshToken', { path: '/api/v1/auth' });
  return res.status(200).json(new ApiResponse(200, null, 'Logged out successfully.'));
});

// @desc    Request a password reset email
// @route   POST /api/v1/auth/forgot-password
// @access  Public
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });

  // Always respond with success to avoid leaking which emails are registered.
  const genericMessage = 'If an account with that email exists, a password reset link has been sent.';

  if (!user || user.authProvider !== 'local') {
    return res.status(200).json(new ApiResponse(200, null, genericMessage));
  }

  const resetToken = user.generatePasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${env.RESET_PASSWORD_URL}?token=${resetToken}`;

  try {
    await sendPasswordResetEmail(user.email, user.name, resetUrl);
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpiry = undefined;
    await user.save({ validateBeforeSave: false });
    throw ApiError.internal('Failed to send password reset email. Please try again later.');
  }

  return res.status(200).json(new ApiResponse(200, null, genericMessage));
});

// @desc    Reset password using token from email
// @route   POST /api/v1/auth/reset-password
// @access  Public
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpiry: { $gt: Date.now() },
  }).select('+password');

  if (!user) {
    throw ApiError.badRequest('Password reset link is invalid or has expired.');
  }

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpiry = undefined;
  user.tokenVersion = (user.tokenVersion || 0) + 1; // invalidate old sessions
  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, null, 'Password reset successfully. Please log in with your new password.'));
});

// @desc    Change password while logged in
// @route   POST /api/v1/auth/change-password
// @access  Private
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (user.authProvider !== 'local') {
    throw ApiError.badRequest('Password change is not available for Google-linked accounts.');
  }

  const isValid = await user.comparePassword(currentPassword);
  if (!isValid) {
    throw ApiError.unauthorized('Current password is incorrect.');
  }

  user.password = newPassword;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();

  return res.status(200).json(new ApiResponse(200, null, 'Password changed successfully.'));
});

// @desc    Get currently authenticated user
// @route   GET /api/v1/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  return res.status(200).json(new ApiResponse(200, { user: req.user.toSafeObject() }, 'User fetched successfully.'));
});

// @desc    Resend email verification link
// @route   POST /api/v1/auth/resend-verification
// @access  Private
export const resendVerification = asyncHandler(async (req, res) => {
  const user = req.user;

  if (user.isEmailVerified) {
    throw ApiError.badRequest('Email is already verified.');
  }

  const verifyToken = user.generateEmailVerificationToken();
  await user.save({ validateBeforeSave: false });

  const verifyUrl = `${env.CLIENT_URL}/verify-email?token=${verifyToken}`;
  await sendVerificationEmail(user.email, user.name, verifyUrl);

  return res.status(200).json(new ApiResponse(200, null, 'Verification email sent.'));
});
