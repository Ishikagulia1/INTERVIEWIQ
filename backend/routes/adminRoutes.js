import express from 'express';
import {
  getAdminDashboard,
  getAllUsers,
  blockUser,
  unblockUser,
  deleteUser,
  getAllQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getPlatformReports,
} from '../controllers/adminController.js';
import validateRequest, { validateQuery } from '../middleware/validateRequest.js';
import { protect } from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import {
  listUsersQuerySchema,
  createQuestionSchema,
  updateQuestionSchema,
  listQuestionsQuerySchema,
} from '../validation/adminValidation.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/reports', getPlatformReports);

router.get('/users', validateQuery(listUsersQuerySchema), getAllUsers);
router.patch('/users/:id/block', blockUser);
router.patch('/users/:id/unblock', unblockUser);
router.delete('/users/:id', deleteUser);

router.get('/questions', validateQuery(listQuestionsQuerySchema), getAllQuestions);
router.post('/questions', validateRequest(createQuestionSchema), createQuestion);
router.put('/questions/:id', validateRequest(updateQuestionSchema), updateQuestion);
router.delete('/questions/:id', deleteQuestion);

export default router;
