import Joi from 'joi';

export const listUsersQuerySchema = Joi.object({
  search: Joi.string().trim().allow('').optional(),
  role: Joi.string().valid('student', 'admin').optional(),
  isBlocked: Joi.boolean().optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

export const createQuestionSchema = Joi.object({
  text: Joi.string().trim().min(5).required(),
  category: Joi.string()
    .valid('HR', 'Technical', 'Company-Specific', 'Behavioral', 'System-Design', 'Coding', 'Daily-Challenge')
    .required(),
  topic: Joi.string().trim().required(),
  difficulty: Joi.string().valid('Easy', 'Medium', 'Hard').default('Medium'),
  company: Joi.string().hex().length(24).allow(null).optional(),
  idealAnswerPoints: Joi.array().items(Joi.string().trim()).default([]),
  followUpQuestions: Joi.array().items(Joi.string().trim()).default([]),
  tags: Joi.array().items(Joi.string().trim()).default([]),
  expectedDurationSeconds: Joi.number().integer().min(15).max(900).default(120),
});

export const updateQuestionSchema = createQuestionSchema.fork(['text', 'category', 'topic'], (schema) =>
  schema.optional()
);

export const listQuestionsQuerySchema = Joi.object({
  search: Joi.string().trim().allow('').optional(),
  category: Joi.string().optional(),
  difficulty: Joi.string().valid('Easy', 'Medium', 'Hard').optional(),
  company: Joi.string().hex().length(24).optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});
