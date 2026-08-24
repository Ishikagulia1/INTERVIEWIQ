import express from 'express';
import {
  getMyProfile,
  updateProfile,
  updateAvatar,
  removeAvatar,
  updatePreferences,
  deleteAccount,
} from '../controllers/userController.js';
import validateRequest from '../middleware/validateRequest.js';
import { protect } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { updateProfileSchema, updatePreferencesSchema } from '../validation/userValidation.js';

const router = express.Router();

router.use(protect);

router.get('/profile', getMyProfile);
router.put('/profile', validateRequest(updateProfileSchema), updateProfile);

router.post('/avatar', uploadImage.single('avatar'), updateAvatar);
router.delete('/avatar', removeAvatar);

router.patch('/preferences', validateRequest(updatePreferencesSchema), updatePreferences);

router.delete('/account', deleteAccount);

export default router;
