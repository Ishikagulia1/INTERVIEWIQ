import Joi from 'joi';

export const updateProfileSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).optional(),
  profile: Joi.object({
    bio: Joi.string().trim().max(300).allow('').optional(),
    linkedin: Joi.string().uri().allow('').optional(),
    github: Joi.string().uri().allow('').optional(),
    portfolio: Joi.string().uri().allow('').optional(),
    college: Joi.string().trim().max(150).allow('').optional(),
    graduationYear: Joi.number().integer().min(1950).max(2100).allow(null).optional(),
    targetRole: Joi.string().trim().max(100).allow('').optional(),
    targetCompanies: Joi.array().items(Joi.string().trim()).optional(),
  }).optional(),
});

export const updatePreferencesSchema = Joi.object({
  darkMode: Joi.boolean().optional(),
  emailNotifications: Joi.boolean().optional(),
  dailyReminders: Joi.boolean().optional(),
});

export const listNotificationsQuerySchema = Joi.object({
  isRead: Joi.boolean().optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(20),
});
