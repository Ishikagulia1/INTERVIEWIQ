import express from 'express';
import {
  uploadResume,
  getLatestResume,
  getMyResumes,
  getResumeById,
  deleteResume,
} from '../controllers/resumeController.js';
import validateRequest, { validateQuery } from '../middleware/validateRequest.js';
import { protect } from '../middleware/auth.js';
import { uploadPdf } from '../middleware/upload.js';
import { uploadResumeSchema, listResumesQuerySchema } from '../validation/resumeValidation.js';

const router = express.Router();

router.use(protect);

router.post('/upload', uploadPdf.single('resume'), validateRequest(uploadResumeSchema), uploadResume);
router.get('/latest', getLatestResume);
router.get('/', validateQuery(listResumesQuerySchema), getMyResumes);
router.get('/:id', getResumeById);
router.delete('/:id', deleteResume);

export default router;
