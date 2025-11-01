/**
 * User Validation Schemas
 * Validates user-related request data
 */

const Joi = require('joi');

/**
 * Update profile validation schema
 */
const updateProfileSchema = Joi.object({
  firstName: Joi.string().min(2).max(50).optional().messages({
    'string.min': 'First name must be at least 2 characters',
    'string.max': 'First name cannot exceed 50 characters',
  }),

  lastName: Joi.string().min(2).max(50).optional().messages({
    'string.min': 'Last name must be at least 2 characters',
    'string.max': 'Last name cannot exceed 50 characters',
  }),

  phone: Joi.string()
    .pattern(/^\+[1-9]\d{1,14}$/)
    .optional()
    .messages({
      'string.pattern.base': 'Phone number must be in E.164 format (e.g., +12345678900)',
    }),

  email: Joi.string().email().optional().messages({
    'string.email': 'Please provide a valid email address',
  }),
});

/**
 * Update user status validation schema (Admin)
 */
const updateStatusSchema = Joi.object({
  status: Joi.string()
    .valid('ACTIVE', 'INACTIVE', 'SUSPENDED')
    .required()
    .messages({
      'any.required': 'Status is required',
      'any.only': 'Status must be one of: ACTIVE, INACTIVE, SUSPENDED',
    }),

  reason: Joi.string().max(500).optional().messages({
    'string.max': 'Reason cannot exceed 500 characters',
  }),
});

/**
 * Query parameters validation for get all users
 */
const getAllUsersQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional().default(1),
  limit: Joi.number().integer().min(1).max(100).optional().default(50),
  role: Joi.string().valid('CUSTOMER', 'STAFF', 'ADMIN', 'MANAGER').optional(),
  isActive: Joi.string().valid('true', 'false').optional(),
  search: Joi.string().max(100).optional(),
  sortBy: Joi.string().valid('createdAt', 'email', 'firstName', 'lastName').optional().default('createdAt'),
  sortOrder: Joi.string().valid('asc', 'desc').optional().default('desc'),
});

/**
 * UUID parameter validation
 */
const idParamSchema = Joi.object({
  id: Joi.string().uuid().required().messages({
    'string.guid': 'Invalid user ID format',
    'any.required': 'User ID is required',
  }),
});

module.exports = {
  updateProfileSchema,
  updateStatusSchema,
  getAllUsersQuerySchema,
  idParamSchema,
};
