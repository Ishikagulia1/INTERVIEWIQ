import Joi from 'joi';

export const progressChartQuerySchema = Joi.object({
  period: Joi.string().valid('daily', 'weekly', 'monthly').default('daily'),
  days: Joi.number().integer().min(1).max(365).default(30),
});

export const leaderboardQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});
