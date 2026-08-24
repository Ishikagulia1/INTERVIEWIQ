import Joi from 'joi';

const roundSchema = Joi.object({
  roundNumber: Joi.number().integer().min(1).required(),
  title: Joi.string().trim().required(),
  description: Joi.string().trim().required(),
  duration: Joi.string().trim().default('45-60 mins'),
  type: Joi.string()
    .valid('online-assessment', 'technical', 'hr', 'managerial', 'system-design', 'group-discussion')
    .required(),
});

const topicSchema = Joi.object({
  topic: Joi.string().trim().required(),
  weight: Joi.number().integer().min(1).max(5).default(3),
});

const preparationSchema = Joi.object({
  title: Joi.string().trim().required(),
  description: Joi.string().trim().required(),
  resourceUrl: Joi.string().uri().allow('').default(''),
});

export const createCompanySchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().min(10).required(),
  industry: Joi.string().trim().default('Technology'),
  website: Joi.string().uri().allow('').default(''),
  headquarters: Joi.string().trim().allow('').default(''),
  difficulty: Joi.string().valid('Easy', 'Medium', 'Hard', 'Very Hard').default('Medium'),
  hiringProcess: Joi.object({
    overview: Joi.string().trim().allow('').default(''),
    rounds: Joi.array().items(roundSchema).default([]),
    averageProcessDuration: Joi.string().trim().default('2-4 weeks'),
  }).default({}),
  frequentlyAskedTopics: Joi.array().items(topicSchema).default([]),
  recommendedPreparation: Joi.array().items(preparationSchema).default([]),
  tags: Joi.array().items(Joi.string().trim()).default([]),
});

export const updateCompanySchema = createCompanySchema.fork(
  ['name', 'description'],
  (schema) => schema.optional()
);

export const listCompaniesQuerySchema = Joi.object({
  search: Joi.string().trim().allow('').optional(),
  difficulty: Joi.string().valid('Easy', 'Medium', 'Hard', 'Very Hard').optional(),
  tag: Joi.string().trim().optional(),
  sort: Joi.string().valid('popular', 'name', 'newest').default('popular'),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(12),
});
