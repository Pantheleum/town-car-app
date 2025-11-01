/**
 * Payment Controller
 * Handles HTTP requests for payment operations
 */

const paymentService = require('../services/payments/paymentService');
const stripeService = require('../integrations/stripe/stripeService');
const ApiResponse = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const logger = require('../config/logger');

/**
 * @desc    Create payment intent for appointment
 * @route   POST /api/v1/payments/create-intent
 * @access  Private (Customer)
 */
exports.createPaymentIntent = asyncHandler(async (req, res) => {
  const { appointmentId } = req.body;
  const userId = req.user.id;

  const paymentIntent = await paymentService.createPaymentIntent(appointmentId, userId);

  return ApiResponse.created(
    res,
    { paymentIntent },
    'Payment intent created successfully'
  );
});

/**
 * @desc    Confirm payment
 * @route   POST /api/v1/payments/confirm
 * @access  Private (Customer)
 */
exports.confirmPayment = asyncHandler(async (req, res) => {
  const { paymentIntentId, paymentMethodId } = req.body;

  const payment = await paymentService.confirmPayment(paymentIntentId, {
    paymentMethodId,
  });

  return ApiResponse.success(
    res,
    { payment },
    'Payment confirmed successfully'
  );
});

/**
 * @desc    Get my payment history
 * @route   GET /api/v1/payments/my-payments
 * @access  Private (Customer)
 */
exports.getMyPayments = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const filters = {
    page: req.query.page,
    limit: req.query.limit,
    status: req.query.status,
    startDate: req.query.startDate,
    endDate: req.query.endDate,
  };

  const result = await paymentService.getMyPayments(userId, filters);

  return ApiResponse.paginated(
    res,
    result.data,
    result.pagination,
    'Payment history retrieved successfully'
  );
});

/**
 * @desc    Get payment by ID
 * @route   GET /api/v1/payments/:id
 * @access  Private
 */
exports.getPaymentById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;

  const payment = await paymentService.getPaymentById(id, userId, userRole);

  return ApiResponse.success(
    res,
    { payment },
    'Payment retrieved successfully'
  );
});

/**
 * @desc    Get payment receipt
 * @route   GET /api/v1/payments/:id/receipt
 * @access  Private
 */
exports.getReceipt = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const receipt = await paymentService.generateReceipt(id, userId);

  return ApiResponse.success(
    res,
    { receipt },
    'Receipt generated successfully'
  );
});

/**
 * @desc    Get all payments (Admin)
 * @route   GET /api/v1/payments
 * @access  Private (Admin/Manager)
 */
exports.getAllPayments = asyncHandler(async (req, res) => {
  const filters = {
    page: req.query.page,
    limit: req.query.limit,
    status: req.query.status,
    startDate: req.query.startDate,
    endDate: req.query.endDate,
    customerId: req.query.customerId,
    search: req.query.search,
  };

  const result = await paymentService.getAllPayments(filters);

  return ApiResponse.paginated(
    res,
    result.data,
    result.pagination,
    'Payments retrieved successfully',
    result.summary
  );
});

/**
 * @desc    Process refund
 * @route   POST /api/v1/payments/:id/refund
 * @access  Private (Admin/Manager)
 */
exports.processRefund = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { amount, reason } = req.body;
  const adminId = req.user.id;

  const payment = await paymentService.processRefund(id, adminId, amount, reason);

  return ApiResponse.success(
    res,
    { payment },
    'Refund processed successfully'
  );
});

/**
 * @desc    Get payment statistics
 * @route   GET /api/v1/payments/stats
 * @access  Private (Admin/Manager)
 */
exports.getPaymentStats = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const stats = await paymentService.getPaymentStats(
    startDate ? new Date(startDate) : null,
    endDate ? new Date(endDate) : null
  );

  return ApiResponse.success(
    res,
    { stats },
    'Payment statistics retrieved successfully'
  );
});

/**
 * @desc    Handle Stripe webhook
 * @route   POST /api/v1/payments/webhook
 * @access  Public (Stripe signature verification)
 */
exports.webhook = asyncHandler(async (req, res) => {
  const sig = req.headers['stripe-signature'];

  if (!sig) {
    throw new AppError('Missing Stripe signature', 400);
  }

  try {
    // Construct webhook event (validates signature)
    const event = stripeService.constructWebhookEvent(req.body, sig);

    // Handle the event
    await paymentService.handleStripeWebhook(event);

    // Return success response to Stripe
    res.json({ received: true });
  } catch (error) {
    logger.error('Webhook error:', error);
    throw new AppError(`Webhook Error: ${error.message}`, 400);
  }
});

module.exports = exports;
