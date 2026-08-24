import Joi from 'joi';

export const uploadResumeSchema = Joi.object({
  targetRole: Joi.string().trim().max(100).allow('').default(''),
});

export const listResumesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(20).default(10),
});
