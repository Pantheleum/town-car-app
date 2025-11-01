const Joi = require('joi');

/**
 * Validation schemas for appointment endpoints
 */

const createAppointmentSchema = Joi.object({
  vehicleId: Joi.string().uuid().required().messages({
    'string.guid': 'Vehicle ID must be a valid UUID',
    'any.required': 'Vehicle ID is required',
  }),
  serviceIds: Joi.array()
    .items(Joi.string().uuid())
    .min(1)
    .required()
    .messages({
      'array.min': 'At least one service must be selected',
      'any.required': 'Services are required',
      'string.guid': 'Service ID must be a valid UUID',
    }),
  scheduledAt: Joi.date()
    .iso()
    .greater('now')
    .required()
    .messages({
      'date.base': 'Scheduled date must be a valid date',
      'date.greater': 'Scheduled date must be in the future',
      'any.required': 'Scheduled date is required',
    }),
  notes: Joi.string().max(500).optional().messages({
    'string.max': 'Notes cannot exceed 500 characters',
  }),
  reminderPreference: Joi.string()
    .valid('SMS', 'EMAIL', 'PUSH', 'NONE')
    .default('PUSH')
    .messages({
      'any.only': 'Reminder preference must be one of: SMS, EMAIL, PUSH, NONE',
    }),
});

const updateAppointmentSchema = Joi.object({
  scheduledAt: Joi.date()
    .iso()
    .greater('now')
    .optional()
    .messages({
      'date.base': 'Scheduled date must be a valid date',
      'date.greater': 'Scheduled date must be in the future',
    }),
  notes: Joi.string().max(500).optional().messages({
    'string.max': 'Notes cannot exceed 500 characters',
  }),
}).min(1).messages({
  'object.min': 'At least one field must be provided for update',
});

const cancelAppointmentSchema = Joi.object({
  reason: Joi.string().max(500).optional().messages({
    'string.max': 'Cancellation reason cannot exceed 500 characters',
  }),
});

const updateStatusSchema = Joi.object({
  status: Joi.string()
    .valid('PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')
    .required()
    .messages({
      'any.only': 'Status must be one of: PENDING, CONFIRMED, IN_PROGRESS, COMPLETED, CANCELLED',
      'any.required': 'Status is required',
    }),
  notes: Joi.string().max(1000).optional().messages({
    'string.max': 'Notes cannot exceed 1000 characters',
  }),
});

const assignStaffSchema = Joi.object({
  staffUserId: Joi.string().uuid().required().messages({
    'string.guid': 'Staff user ID must be a valid UUID',
    'any.required': 'Staff user ID is required',
  }),
});

const mechanicNotesSchema = Joi.object({
  notes: Joi.string().min(1).max(2000).required().messages({
    'string.min': 'Notes cannot be empty',
    'string.max': 'Notes cannot exceed 2000 characters',
    'any.required': 'Notes are required',
  }),
});

const completeAppointmentSchema = Joi.object({
  actualCost: Joi.number().positive().optional().messages({
    'number.base': 'Actual cost must be a number',
    'number.positive': 'Actual cost must be positive',
  }),
  notes: Joi.string().max(2000).optional().messages({
    'string.max': 'Notes cannot exceed 2000 characters',
  }),
  mileage: Joi.number().integer().min(0).optional().messages({
    'number.base': 'Mileage must be a number',
    'number.integer': 'Mileage must be a whole number',
    'number.min': 'Mileage cannot be negative',
  }),
});

const checkAvailabilitySchema = Joi.object({
  date: Joi.date().iso().required().messages({
    'date.base': 'Date must be a valid date',
    'any.required': 'Date is required',
  }),
  duration: Joi.number().integer().min(15).max(480).default(60).messages({
    'number.base': 'Duration must be a number',
    'number.integer': 'Duration must be a whole number',
    'number.min': 'Duration must be at least 15 minutes',
    'number.max': 'Duration cannot exceed 480 minutes (8 hours)',
  }),
});

module.exports = {
  createAppointmentSchema,
  updateAppointmentSchema,
  cancelAppointmentSchema,
  updateStatusSchema,
  assignStaffSchema,
  mechanicNotesSchema,
  completeAppointmentSchema,
  checkAvailabilitySchema,
};
