/**
 * Payment Service
 * Business logic for payment processing
 */

const { PrismaClient } = require('@prisma/client');
const stripeService = require('../../integrations/stripe/stripeService');
const AppError = require('../../utils/AppError');
const logger = require('../../config/logger');

const prisma = new PrismaClient();

/**
 * Create payment intent for appointment
 * @param {string} appointmentId - Appointment ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Payment intent with client secret
 */
async function createPaymentIntent(appointmentId, userId) {
  try {
    // Get appointment details with all necessary relations
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        customer: true,
        vehicle: {
          include: {
            make: true,
            model: true,
          },
        },
        services: {
          include: {
            service: true,
          },
        },
      },
    });

    if (!appointment) {
      throw new AppError('Appointment not found', 404);
    }

    // Verify user owns appointment or is staff/admin
    if (appointment.customerId !== userId) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user || !['ADMIN', 'MANAGER', 'STAFF'].includes(user.role)) {
        throw new AppError('Not authorized to create payment for this appointment', 403);
      }
    }

    // Check if payment already exists for this appointment
    const existingPayment = await prisma.payment.findFirst({
      where: {
        appointmentId,
        status: {
          in: ['PENDING', 'PROCESSING', 'COMPLETED'],
        },
      },
    });

    if (existingPayment) {
      throw new AppError('Payment already exists for this appointment', 400);
    }

    // Calculate total amount from appointment services
    const amount = appointment.estimatedCost || appointment.services.reduce(
      (total, as) => total + Number(as.totalPrice),
      0
    );

    if (amount <= 0) {
      throw new AppError('Invalid payment amount', 400);
    }

    // Convert to cents for Stripe (multiply by 100)
    const amountInCents = Math.round(amount * 100);

    // Calculate tax (assuming 8% - adjust as needed)
    const taxAmount = amount * 0.08;
    const totalAmount = amount + taxAmount;

    // Create description
    const serviceNames = appointment.services.map(as => as.service.name).join(', ');
    const description = `Car service: ${serviceNames} for ${appointment.vehicle.make.name} ${appointment.vehicle.model.name}`;

    // Create Stripe payment intent
    const paymentIntent = await stripeService.createPaymentIntent({
      amount: amountInCents,
      currency: 'usd',
      userId: appointment.customerId,
      appointmentId,
      description,
    });

    // Create payment record in database
    const payment = await prisma.payment.create({
      data: {
        appointmentId,
        amount,
        taxAmount,
        totalAmount,
        currency: 'USD',
        status: 'PENDING',
        method: 'CREDIT_CARD',
        stripePaymentId: paymentIntent.paymentIntentId,
      },
    });

    logger.info(`Payment intent created for appointment ${appointmentId}`, {
      paymentId: payment.id,
      amount: totalAmount,
    });

    return {
      paymentId: payment.id,
      clientSecret: paymentIntent.clientSecret,
      amount: payment.amount,
      taxAmount: payment.taxAmount,
      totalAmount: payment.totalAmount,
      currency: payment.currency,
    };
  } catch (error) {
    logger.error('Error creating payment intent:', error);
    throw error;
  }
}

/**
 * Confirm payment
 * @param {string} paymentIntentId - Stripe payment intent ID
 * @param {Object} paymentMethodData - Payment method data (optional)
 * @returns {Promise<Object>} Updated payment
 */
async function confirmPayment(paymentIntentId, paymentMethodData = {}) {
  try {
    // Find payment record by Stripe payment intent ID
    const payment = await prisma.payment.findUnique({
      where: { stripePaymentId: paymentIntentId },
      include: {
        appointment: {
          include: {
            customer: true,
            vehicle: {
              include: {
                make: true,
                model: true,
              },
            },
          },
        },
      },
    });

    if (!payment) {
      throw new AppError('Payment not found', 404);
    }

    // Confirm payment via Stripe (if payment method provided)
    if (paymentMethodData.paymentMethodId) {
      await stripeService.confirmPayment(
        paymentIntentId,
        paymentMethodData.paymentMethodId
      );
    }

    // Retrieve payment intent status from Stripe
    const stripePaymentIntent = await stripeService.retrievePaymentIntent(paymentIntentId);

    // Update payment status to COMPLETED
    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: stripePaymentIntent.status === 'succeeded' ? 'COMPLETED' : 'PROCESSING',
        paidAt: stripePaymentIntent.status === 'succeeded' ? new Date() : null,
      },
      include: {
        appointment: {
          include: {
            customer: true,
            vehicle: {
              include: {
                make: true,
                model: true,
              },
            },
            services: {
              include: {
                service: true,
              },
            },
          },
        },
      },
    });

    // Update appointment status to CONFIRMED if payment succeeded
    if (stripePaymentIntent.status === 'succeeded') {
      await prisma.appointment.update({
        where: { id: payment.appointmentId },
        data: {
          status: payment.appointment.status === 'PENDING' ? 'CONFIRMED' : payment.appointment.status,
        },
      });

      // TODO: Send payment confirmation notification
      // TODO: Send receipt via email
      logger.info(`Payment confirmed for appointment ${payment.appointmentId}`);
    }

    return updatedPayment;
  } catch (error) {
    logger.error('Error confirming payment:', error);
    throw error;
  }
}

/**
 * Get user's payment history
 * @param {string} userId - User ID
 * @param {Object} filters - Filter options
 * @returns {Promise<Object>} Paginated payments
 */
async function getMyPayments(userId, filters = {}) {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      startDate,
      endDate,
    } = filters;

    const skip = (page - 1) * limit;

    // Build where clause
    const where = {
      appointment: {
        customerId: userId,
      },
    };

    if (status) {
      where.status = status;
    }

    if (startDate || endDate) {
      where.transactionDate = {};
      if (startDate) {
        where.transactionDate.gte = new Date(startDate);
      }
      if (endDate) {
        where.transactionDate.lte = new Date(endDate);
      }
    }

    // Get total count
    const total = await prisma.payment.count({ where });

    // Get payments
    const payments = await prisma.payment.findMany({
      where,
      include: {
        appointment: {
          include: {
            vehicle: {
              include: {
                make: true,
                model: true,
              },
            },
            services: {
              include: {
                service: true,
              },
            },
          },
        },
      },
      orderBy: {
        transactionDate: 'desc',
      },
      skip,
      take: parseInt(limit),
    });

    return {
      data: payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
      },
    };
  } catch (error) {
    logger.error('Error fetching payment history:', error);
    throw error;
  }
}

/**
 * Get payment by ID
 * @param {string} paymentId - Payment ID
 * @param {string} userId - User ID
 * @param {string} userRole - User role
 * @returns {Promise<Object>} Payment details
 */
async function getPaymentById(paymentId, userId, userRole) {
  try {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        appointment: {
          include: {
            customer: true,
            vehicle: {
              include: {
                make: true,
                model: true,
              },
            },
            services: {
              include: {
                service: true,
              },
            },
          },
        },
      },
    });

    if (!payment) {
      throw new AppError('Payment not found', 404);
    }

    // Verify access (owner or staff/admin)
    if (
      payment.appointment.customerId !== userId &&
      !['ADMIN', 'MANAGER', 'STAFF'].includes(userRole)
    ) {
      throw new AppError('Not authorized to view this payment', 403);
    }

    return payment;
  } catch (error) {
    logger.error('Error fetching payment:', error);
    throw error;
  }
}

/**
 * Generate receipt
 * @param {string} paymentId - Payment ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Receipt data
 */
async function generateReceipt(paymentId, userId) {
  try {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        appointment: {
          include: {
            customer: true,
            vehicle: {
              include: {
                make: true,
                model: true,
              },
            },
            services: {
              include: {
                service: true,
              },
            },
          },
        },
      },
    });

    if (!payment) {
      throw new AppError('Payment not found', 404);
    }

    // Verify user owns payment
    if (payment.appointment.customerId !== userId) {
      throw new AppError('Not authorized to view this receipt', 403);
    }

    // Only generate receipt for completed payments
    if (payment.status !== 'COMPLETED') {
      throw new AppError('Receipt only available for completed payments', 400);
    }

    // Format receipt
    const receipt = {
      receiptNumber: `REC-${payment.id.substring(0, 8).toUpperCase()}`,
      date: payment.paidAt || payment.transactionDate,
      customer: {
        name: `${payment.appointment.customer.firstName} ${payment.appointment.customer.lastName}`,
        email: payment.appointment.customer.email,
        phone: payment.appointment.customer.phone || 'N/A',
      },
      vehicle: {
        make: payment.appointment.vehicle.make.name,
        model: payment.appointment.vehicle.model.name,
        year: payment.appointment.vehicle.year,
        licensePlate: payment.appointment.vehicle.licensePlate,
      },
      services: payment.appointment.services.map(as => ({
        name: as.service.name,
        quantity: as.quantity,
        unitPrice: Number(as.unitPrice),
        totalPrice: Number(as.totalPrice),
      })),
      subtotal: Number(payment.amount),
      tax: Number(payment.taxAmount || 0),
      total: Number(payment.totalAmount),
      paymentMethod: payment.method,
      transactionId: payment.stripePaymentId,
      status: payment.status,
    };

    logger.info(`Receipt generated for payment ${paymentId}`);

    return receipt;
  } catch (error) {
    logger.error('Error generating receipt:', error);
    throw error;
  }
}

/**
 * Process refund (Admin)
 * @param {string} paymentId - Payment ID
 * @param {string} adminId - Admin user ID
 * @param {number} amount - Refund amount (optional, full refund if not provided)
 * @param {string} reason - Refund reason
 * @returns {Promise<Object>} Updated payment
 */
async function processRefund(paymentId, adminId, amount, reason) {
  try {
    // Get payment record
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        appointment: true,
      },
    });

    if (!payment) {
      throw new AppError('Payment not found', 404);
    }

    // Validate can refund
    if (payment.status !== 'COMPLETED') {
      throw new AppError('Only completed payments can be refunded', 400);
    }

    if (payment.refundedAt) {
      throw new AppError('Payment has already been refunded', 400);
    }

    // Determine refund amount
    const refundAmount = amount || Number(payment.totalAmount);

    if (refundAmount > Number(payment.totalAmount)) {
      throw new AppError('Refund amount cannot exceed payment amount', 400);
    }

    // Process refund via Stripe
    const refundResult = await stripeService.processRefund(
      payment.appointmentId,
      Math.round(refundAmount * 100), // Convert to cents
      reason
    );

    // Update payment status
    const isPartialRefund = refundAmount < Number(payment.totalAmount);
    const updatedPayment = await prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: isPartialRefund ? 'REFUNDED' : 'REFUNDED', // Note: schema doesn't have PARTIALLY_REFUNDED
        refundedAt: new Date(),
        refundAmount,
        refundReason: reason,
      },
      include: {
        appointment: {
          include: {
            customer: true,
          },
        },
      },
    });

    // Update appointment if full refund
    if (!isPartialRefund) {
      await prisma.appointment.update({
        where: { id: payment.appointmentId },
        data: {
          status: 'CANCELLED',
        },
      });
    }

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'REFUND_PROCESSED',
        entityType: 'Payment',
        entityId: paymentId,
        changes: {
          refundAmount,
          reason,
          isPartialRefund,
        },
      },
    });

    // TODO: Send refund notification to customer

    logger.info(`Refund processed for payment ${paymentId}`, {
      refundAmount,
      isPartialRefund,
    });

    return updatedPayment;
  } catch (error) {
    logger.error('Error processing refund:', error);
    throw error;
  }
}

/**
 * Get all payments (Admin)
 * @param {Object} filters - Filter options
 * @returns {Promise<Object>} Paginated payments
 */
async function getAllPayments(filters = {}) {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      startDate,
      endDate,
      customerId,
      search,
    } = filters;

    const skip = (page - 1) * limit;

    // Build where clause
    const where = {};

    if (status) {
      where.status = status;
    }

    if (customerId) {
      where.appointment = {
        customerId,
      };
    }

    if (startDate || endDate) {
      where.transactionDate = {};
      if (startDate) {
        where.transactionDate.gte = new Date(startDate);
      }
      if (endDate) {
        where.transactionDate.lte = new Date(endDate);
      }
    }

    // Get total count
    const total = await prisma.payment.count({ where });

    // Get payments
    const payments = await prisma.payment.findMany({
      where,
      include: {
        appointment: {
          include: {
            customer: true,
            vehicle: {
              include: {
                make: true,
                model: true,
              },
            },
            services: {
              include: {
                service: true,
              },
            },
          },
        },
      },
      orderBy: {
        transactionDate: 'desc',
      },
      skip,
      take: parseInt(limit),
    });

    // Calculate totals
    const totals = await prisma.payment.aggregate({
      where,
      _sum: {
        totalAmount: true,
      },
      _avg: {
        totalAmount: true,
      },
    });

    return {
      data: payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
      },
      summary: {
        totalRevenue: Number(totals._sum.totalAmount || 0),
        averageTransactionValue: Number(totals._avg.totalAmount || 0),
        transactionCount: total,
      },
    };
  } catch (error) {
    logger.error('Error fetching all payments:', error);
    throw error;
  }
}

/**
 * Get payment statistics (Admin)
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Promise<Object>} Payment statistics
 */
async function getPaymentStats(startDate, endDate) {
  try {
    const where = {};

    if (startDate || endDate) {
      where.transactionDate = {};
      if (startDate) {
        where.transactionDate.gte = new Date(startDate);
      }
      if (endDate) {
        where.transactionDate.lte = new Date(endDate);
      }
    }

    // Total revenue and transaction count
    const totals = await prisma.payment.aggregate({
      where: {
        ...where,
        status: 'COMPLETED',
      },
      _sum: {
        totalAmount: true,
      },
      _avg: {
        totalAmount: true,
      },
      _count: true,
    });

    // Refund statistics
    const refunds = await prisma.payment.aggregate({
      where: {
        ...where,
        status: 'REFUNDED',
      },
      _sum: {
        refundAmount: true,
      },
      _count: true,
    });

    // Payment method breakdown
    const paymentMethods = await prisma.payment.groupBy({
      by: ['method'],
      where: {
        ...where,
        status: 'COMPLETED',
      },
      _sum: {
        totalAmount: true,
      },
      _count: true,
    });

    // Daily revenue (last 30 days or date range)
    const dailyRevenue = await prisma.$queryRaw`
      SELECT
        DATE(transaction_date) as date,
        COUNT(*) as transaction_count,
        SUM(total_amount) as revenue
      FROM payments
      WHERE status = 'COMPLETED'
        ${startDate ? prisma.$queryRawUnsafe(`AND transaction_date >= '${startDate.toISOString()}'`) : prisma.$queryRawUnsafe('')}
        ${endDate ? prisma.$queryRawUnsafe(`AND transaction_date <= '${endDate.toISOString()}'`) : prisma.$queryRawUnsafe('')}
      GROUP BY DATE(transaction_date)
      ORDER BY date DESC
      LIMIT 30
    `;

    // Calculate refund rate
    const totalTransactions = totals._count;
    const refundCount = refunds._count;
    const refundRate = totalTransactions > 0 ? (refundCount / totalTransactions) * 100 : 0;

    return {
      totalRevenue: Number(totals._sum.totalAmount || 0),
      averageTransactionValue: Number(totals._avg.totalAmount || 0),
      transactionCount: totalTransactions,
      refundedAmount: Number(refunds._sum.refundAmount || 0),
      refundCount,
      refundRate: Math.round(refundRate * 100) / 100,
      paymentMethodBreakdown: paymentMethods.map(pm => ({
        method: pm.method,
        count: pm._count,
        totalAmount: Number(pm._sum.totalAmount || 0),
      })),
      dailyRevenue: dailyRevenue.map(dr => ({
        date: dr.date,
        transactionCount: Number(dr.transaction_count),
        revenue: Number(dr.revenue),
      })),
    };
  } catch (error) {
    logger.error('Error fetching payment statistics:', error);
    throw error;
  }
}

/**
 * Handle Stripe webhook events
 * @param {Object} event - Stripe webhook event
 * @returns {Promise<void>}
 */
async function handleStripeWebhook(event) {
  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSuccess(event.data.object);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentFailure(event.data.object);
        break;

      case 'charge.refunded':
        await handleRefundComplete(event.data.object);
        break;

      default:
        logger.info(`Unhandled webhook event type: ${event.type}`);
    }
  } catch (error) {
    logger.error('Error handling webhook:', error);
    throw error;
  }
}

/**
 * Handle successful payment webhook
 * @param {Object} paymentIntent - Payment intent from webhook
 * @returns {Promise<void>}
 */
async function handlePaymentSuccess(paymentIntent) {
  try {
    // Update payment status
    const payment = await prisma.payment.update({
      where: { stripePaymentId: paymentIntent.id },
      data: {
        status: 'COMPLETED',
        paidAt: new Date(),
      },
      include: {
        appointment: {
          include: {
            customer: true,
          },
        },
      },
    });

    // Update appointment status
    await prisma.appointment.update({
      where: { id: payment.appointmentId },
      data: {
        status: 'CONFIRMED',
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: payment.appointment.customerId,
        type: 'PAYMENT_RECEIVED',
        status: 'PENDING',
        title: 'Payment Successful',
        message: `Your payment of $${payment.totalAmount} has been processed successfully.`,
        data: {
          paymentId: payment.id,
          appointmentId: payment.appointmentId,
        },
      },
    });

    logger.info(`Payment success webhook processed for ${payment.id}`);
  } catch (error) {
    logger.error('Error handling payment success webhook:', error);
    throw error;
  }
}

/**
 * Handle failed payment webhook
 * @param {Object} paymentIntent - Payment intent from webhook
 * @returns {Promise<void>}
 */
async function handlePaymentFailure(paymentIntent) {
  try {
    // Update payment status
    const payment = await prisma.payment.update({
      where: { stripePaymentId: paymentIntent.id },
      data: {
        status: 'FAILED',
        notes: paymentIntent.last_payment_error?.message || 'Payment failed',
      },
      include: {
        appointment: {
          include: {
            customer: true,
          },
        },
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: payment.appointment.customerId,
        type: 'PAYMENT_RECEIVED',
        status: 'PENDING',
        title: 'Payment Failed',
        message: 'Your payment could not be processed. Please try again or contact support.',
        data: {
          paymentId: payment.id,
          appointmentId: payment.appointmentId,
        },
      },
    });

    logger.warn(`Payment failure webhook processed for ${payment.id}`);
  } catch (error) {
    logger.error('Error handling payment failure webhook:', error);
    throw error;
  }
}

/**
 * Handle refund complete webhook
 * @param {Object} charge - Charge from webhook
 * @returns {Promise<void>}
 */
async function handleRefundComplete(charge) {
  try {
    logger.info(`Refund completed for charge ${charge.id}`);
    // Additional refund handling logic if needed
  } catch (error) {
    logger.error('Error handling refund complete webhook:', error);
    throw error;
  }
}

module.exports = {
  createPaymentIntent,
  confirmPayment,
  getMyPayments,
  getPaymentById,
  generateReceipt,
  processRefund,
  getAllPayments,
  getPaymentStats,
  handleStripeWebhook,
};
