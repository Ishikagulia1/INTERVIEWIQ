import Joi from 'joi';

export const startInterviewSchema = Joi.object({
  type: Joi.string().valid('HR', 'Technical', 'Company-Specific', 'Mixed').required(),
  companySlug: Joi.string().trim().when('type', {
    is: 'Company-Specific',
    then: Joi.required(),
    otherwise: Joi.optional().allow(''),
  }),
  topic: Joi.string().trim().allow('').optional(),
  numQuestions: Joi.number().integer().min(3).max(20).default(8),
});

export const submitResponseSchema = Joi.object({
  transcript: Joi.string().trim().allow('').default(''),
  durationSeconds: Joi.number().integer().min(0).default(0),
});

export const listInterviewsQuerySchema = Joi.object({
  status: Joi.string().valid('in-progress', 'completed', 'abandoned').optional(),
  type: Joi.string().valid('HR', 'Technical', 'Company-Specific', 'Mixed').optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
});
