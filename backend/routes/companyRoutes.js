import express from 'express';
import {
  getAllCompanies,
  getCompanyBySlug,
  getCompanyQuestions,
  createCompany,
  updateCompany,
  deleteCompany,
  getCompanyTags,
} from '../controllers/companyController.js';
import validateRequest, { validateQuery } from '../middleware/validateRequest.js';
import { protect } from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import { uploadImage } from '../middleware/upload.js';
import {
  createCompanySchema,
  updateCompanySchema,
  listCompaniesQuerySchema,
} from '../validation/companyValidation.js';

const router = express.Router();

// ---------- Public routes ----------
router.get('/', validateQuery(listCompaniesQuerySchema), getAllCompanies);
router.get('/meta/tags', getCompanyTags);
router.get('/:slug', getCompanyBySlug);
router.get('/:slug/questions', getCompanyQuestions);

// ---------- Admin-only routes ----------
router.post(
  '/',
  protect,
  authorize('admin'),
  uploadImage.single('logo'),
  validateRequest(createCompanySchema),
  createCompany
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  uploadImage.single('logo'),
  validateRequest(updateCompanySchema),
  updateCompany
);

router.delete('/:id', protect, authorize('admin'), deleteCompany);

export default router;
