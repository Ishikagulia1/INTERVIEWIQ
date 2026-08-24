import express from 'express';
import {
  startInterview,
  getInterviewById,
  submitAnswer,
  skipQuestion,
  completeInterview,
  abandonInterview,
  getMyInterviews,
  getDailyChallenge,
} from '../controllers/interviewController.js';
import validateRequest, { validateQuery } from '../middleware/validateRequest.js';
import { protect } from '../middleware/auth.js';
import { uploadAudio } from '../middleware/upload.js';
import {
  startInterviewSchema,
  submitResponseSchema,
  listInterviewsQuerySchema,
} from '../validation/interviewValidation.js';

const router = express.Router();

router.use(protect);

router.get('/daily-challenge', getDailyChallenge);
router.get('/', validateQuery(listInterviewsQuerySchema), getMyInterviews);
router.post('/start', validateRequest(startInterviewSchema), startInterview);
router.get('/:id', getInterviewById);
router.post(
  '/:id/answer/:questionId',
  uploadAudio.single('audio'),
  validateRequest(submitResponseSchema),
  submitAnswer
);
router.post('/:id/skip/:questionId', skipQuestion);
router.post('/:id/complete', completeInterview);
router.post('/:id/abandon', abandonInterview);

export default router;
