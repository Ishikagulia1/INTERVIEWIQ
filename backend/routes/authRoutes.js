import express from 'express';
import {
  signup,
  login,
  googleAuth,
  refreshAccessToken,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  verifyEmail,
  resendVerification,
  getMe,
} from '../controllers/authController.js';
import validateRequest from '../middleware/validateRequest.js';
import { protect } from '../middleware/auth.js';
import { authLimiter, passwordResetLimiter } from '../middleware/rateLimiter.js';
import {
  signupSchema,
  loginSchema,
  googleAuthSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  verifyEmailSchema,
} from '../validation/authValidation.js';

const router = express.Router();

router.post('/signup', authLimiter, validateRequest(signupSchema), signup);
router.post('/login', authLimiter, validateRequest(loginSchema), login);
router.post('/google', authLimiter, validateRequest(googleAuthSchema), googleAuth);
router.post('/refresh', refreshAccessToken);
router.post('/logout', protect, logout);

router.post('/verify-email', validateRequest(verifyEmailSchema), verifyEmail);
router.post('/resend-verification', protect, resendVerification);

router.post(
  '/forgot-password',
  passwordResetLimiter,
  validateRequest(forgotPasswordSchema),
  forgotPassword
);
router.post('/reset-password', validateRequest(resetPasswordSchema), resetPassword);
router.post('/change-password', protect, validateRequest(changePasswordSchema), changePassword);

router.get('/me', protect, getMe);

export default router;
