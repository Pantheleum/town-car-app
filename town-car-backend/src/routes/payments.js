const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validate, validateQuery, validateParams } = require('../middleware/validate');
const paymentController = require('../controllers/paymentController');
const {
  createPaymentIntentSchema,
  confirmPaymentSchema,
  refundSchema,
  getPaymentsQuerySchema,
  getPaymentStatsQuerySchema,
  paymentIdParamSchema,
} = require('../validators/paymentValidator');

/**
 * Payment Management Routes
 */

// ==========================================
// PUBLIC ROUTES
// ==========================================

// Stripe webhook endpoint (Public - validates via webhook signature)
// IMPORTANT: This must be BEFORE express.json() middleware
router.post('/webhook', express.raw({ type: 'application/json' }), paymentController.webhook);

// ==========================================
// ADMIN/MANAGER ROUTES
// ==========================================

// Get payment statistics (Admin/Manager only)
// IMPORTANT: Specific routes must come BEFORE parameterized routes
router.get(
  '/stats',
  protect,
  authorize('ADMIN', 'MANAGER'),
  validateQuery(getPaymentStatsQuerySchema),
  paymentController.getPaymentStats
);

// Get all payments (Admin/Manager only)
router.get(
  '/',
  protect,
  authorize('ADMIN', 'MANAGER'),
  validateQuery(getPaymentsQuerySchema),
  paymentController.getAllPayments
);

// ==========================================
// CUSTOMER ROUTES
// ==========================================

// Get payment history for current user
router.get(
  '/my-payments',
  protect,
  validateQuery(getPaymentsQuerySchema),
  paymentController.getMyPayments
);

// Create payment intent (Stripe)
router.post(
  '/create-intent',
  protect,
  validate(createPaymentIntentSchema),
  paymentController.createPaymentIntent
);

// Confirm payment
router.post(
  '/confirm',
  protect,
  validate(confirmPaymentSchema),
  paymentController.confirmPayment
);

// Get payment receipt
// IMPORTANT: /:id/receipt must come BEFORE /:id
router.get(
  '/:id/receipt',
  protect,
  validateParams(paymentIdParamSchema),
  paymentController.getReceipt
);

// Refund payment (Admin/Manager only)
router.post(
  '/:id/refund',
  protect,
  authorize('ADMIN', 'MANAGER'),
  validateParams(paymentIdParamSchema),
  validate(refundSchema),
  paymentController.processRefund
);

// Get payment by ID
router.get(
  '/:id',
  protect,
  validateParams(paymentIdParamSchema),
  paymentController.getPaymentById
);

module.exports = router;
