/**
 * Payment Validation Schemas
 * Uses Joi for request validation
 */

const Joi = require('joi');

/**
 * Create payment intent validation schema
 */
const createPaymentIntentSchema = Joi.object({
  appointmentId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Invalid appointment ID format',
      'any.required': 'Appointment ID is required',
    }),
});

/**
 * Confirm payment validation schema
 */
const confirmPaymentSchema = Joi.object({
  paymentIntentId: Joi.string()
    .required()
    .messages({
      'any.required': 'Payment intent ID is required',
    }),
  paymentMethodId: Joi.string()
    .optional()
    .allow('')
    .messages({
      'string.base': 'Payment method ID must be a string',
    }),
});

/**
 * Process refund validation schema
 */
const refundSchema = Joi.object({
  amount: Joi.number()
    .positive()
    .precision(2)
    .optional()
    .messages({
      'number.base': 'Amount must be a number',
      'number.positive': 'Amount must be positive',
    }),
  reason: Joi.string()
    .max(500)
    .required()
    .messages({
      'string.base': 'Reason must be a string',
      'string.max': 'Reason cannot exceed 500 characters',
      'any.required': 'Refund reason is required',
    }),
});

/**
 * Get payments query validation schema
 */
const getPaymentsQuerySchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .messages({
      'number.base': 'Page must be a number',
      'number.integer': 'Page must be an integer',
      'number.min': 'Page must be at least 1',
    }),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(10)
    .messages({
      'number.base': 'Limit must be a number',
      'number.integer': 'Limit must be an integer',
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit cannot exceed 100',
    }),
  status: Joi.string()
    .valid('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED', 'CANCELLED')
    .optional()
    .messages({
      'any.only': 'Invalid payment status',
    }),
  startDate: Joi.date()
    .iso()
    .optional()
    .messages({
      'date.base': 'Start date must be a valid date',
      'date.format': 'Start date must be in ISO format',
    }),
  endDate: Joi.date()
    .iso()
    .min(Joi.ref('startDate'))
    .optional()
    .messages({
      'date.base': 'End date must be a valid date',
      'date.format': 'End date must be in ISO format',
      'date.min': 'End date must be after start date',
    }),
  customerId: Joi.string()
    .uuid()
    .optional()
    .messages({
      'string.guid': 'Invalid customer ID format',
    }),
  search: Joi.string()
    .max(100)
    .optional()
    .messages({
      'string.max': 'Search query cannot exceed 100 characters',
    }),
});

/**
 * Get payment statistics query validation schema
 */
const getPaymentStatsQuerySchema = Joi.object({
  startDate: Joi.date()
    .iso()
    .optional()
    .messages({
      'date.base': 'Start date must be a valid date',
      'date.format': 'Start date must be in ISO format',
    }),
  endDate: Joi.date()
    .iso()
    .min(Joi.ref('startDate'))
    .optional()
    .messages({
      'date.base': 'End date must be a valid date',
      'date.format': 'End date must be in ISO format',
      'date.min': 'End date must be after start date',
    }),
});

/**
 * Payment ID param validation schema
 */
const paymentIdParamSchema = Joi.object({
  id: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Invalid payment ID format',
      'any.required': 'Payment ID is required',
    }),
});

module.exports = {
  createPaymentIntentSchema,
  confirmPaymentSchema,
  refundSchema,
  getPaymentsQuerySchema,
  getPaymentStatsQuerySchema,
  paymentIdParamSchema,
};
