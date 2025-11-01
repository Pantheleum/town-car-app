const { prisma } = require('../../config/database');
const AppError = require('../../utils/AppError');
const Pagination = require('../../utils/pagination');

/**
 * Appointment Service
 * Handles all appointment-related business logic
 */
class AppointmentService {
  /**
   * Get user's appointments with filters
   * @param {String} userId - User ID
   * @param {Object} filters - Filter options (status, startDate, endDate)
   * @param {Number} page - Page number
   * @param {Number} limit - Items per page
   * @returns {Object} Paginated appointments
   */
  async getMyAppointments(userId, filters = {}, page = 1, limit = 10) {
    const where = {
      customerId: userId,
      deletedAt: null,
    };

    // Filter by status
    if (filters.status) {
      where.status = filters.status;
    }

    // Filter by date range
    if (filters.startDate || filters.endDate) {
      where.scheduledAt = {};
      if (filters.startDate) {
        where.scheduledAt.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.scheduledAt.lte = new Date(filters.endDate);
      }
    }

    const result = await Pagination.paginate('appointment', {
      page,
      limit,
      where,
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
        staff: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
        payments: {
          select: {
            id: true,
            amount: true,
            status: true,
            method: true,
            paidAt: true,
          },
        },
      },
      orderBy: { scheduledAt: 'desc' },
    });

    return result;
  }

  /**
   * Get all appointments (Staff/Admin)
   * @param {Object} filters - Filter options
   * @param {Number} page - Page number
   * @param {Number} limit - Items per page
   * @returns {Object} Paginated appointments
   */
  async getAllAppointments(filters = {}, page = 1, limit = 10) {
    const where = { deletedAt: null };

    // Filter by status
    if (filters.status) {
      where.status = filters.status;
    }

    // Filter by staff
    if (filters.staffId) {
      where.staffId = filters.staffId;
    }

    // Filter by customer
    if (filters.customerId) {
      where.customerId = filters.customerId;
    }

    // Filter by date range
    if (filters.startDate || filters.endDate) {
      where.scheduledAt = {};
      if (filters.startDate) {
        where.scheduledAt.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.scheduledAt.lte = new Date(filters.endDate);
      }
    }

    // Search by appointment number
    if (filters.search) {
      where.appointmentNumber = {
        contains: filters.search,
        mode: 'insensitive',
      };
    }

    const result = await Pagination.paginate('appointment', {
      page,
      limit,
      where,
      include: {
        customer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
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
        staff: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
        payments: {
          select: {
            id: true,
            amount: true,
            status: true,
            method: true,
            paidAt: true,
          },
        },
      },
      orderBy: { scheduledAt: 'desc' },
    });

    return result;
  }

  /**
   * Get appointment by ID
   * @param {String} appointmentId - Appointment ID
   * @param {String} userId - User ID
   * @param {String} userRole - User role
   * @returns {Object} Appointment details
   */
  async getAppointmentById(appointmentId, userId, userRole) {
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        customer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            profileImage: true,
          },
        },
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
        staff: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
              },
            },
          },
        },
        payments: true,
        reviews: true,
      },
    });

    if (!appointment || appointment.deletedAt) {
      throw new AppError('Appointment not found', 404);
    }

    // Check access permissions
    const isOwner = appointment.customerId === userId;
    const isStaff = ['STAFF', 'ADMIN', 'MANAGER'].includes(userRole);

    if (!isOwner && !isStaff) {
      throw new AppError('Not authorized to access this appointment', 403);
    }

    return appointment;
  }

  /**
   * Check availability for a date and duration
   * @param {Date} date - Date to check
   * @param {Number} duration - Duration in minutes (default 60)
   * @returns {Array} Available time slots
   */
  async checkAvailability(date, duration = 60) {
    const requestedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Cannot book in the past
    if (requestedDate < today) {
      throw new AppError('Cannot check availability for past dates', 400);
    }

    // Business hours: 9 AM - 6 PM
    const businessStart = 9; // 9 AM
    const businessEnd = 18; // 6 PM
    const slotBuffer = 15; // 15 minutes buffer between appointments

    // Get start and end of day
    const startOfDay = new Date(requestedDate);
    startOfDay.setHours(businessStart, 0, 0, 0);

    const endOfDay = new Date(requestedDate);
    endOfDay.setHours(businessEnd, 0, 0, 0);

    // Get all appointments for the date
    const existingAppointments = await prisma.appointment.findMany({
      where: {
        scheduledAt: {
          gte: startOfDay,
          lt: endOfDay,
        },
        status: {
          in: ['PENDING', 'CONFIRMED', 'IN_PROGRESS'],
        },
        deletedAt: null,
      },
      include: {
        services: {
          include: {
            service: {
              select: {
                duration: true,
              },
            },
          },
        },
      },
      orderBy: { scheduledAt: 'asc' },
    });

    // Calculate blocked time slots
    const blockedSlots = existingAppointments.map((appt) => {
      const start = new Date(appt.scheduledAt);

      // Calculate total duration of appointment (sum of all services)
      const totalDuration = appt.services.reduce((sum, as) => {
        return sum + (as.service.duration || 60);
      }, 0);

      const end = new Date(start.getTime() + (totalDuration + slotBuffer) * 60000);

      return { start, end };
    });

    // Generate available slots
    const availableSlots = [];
    const slotDuration = duration + slotBuffer; // Include buffer
    let currentTime = new Date(startOfDay);

    while (currentTime < endOfDay) {
      const slotEnd = new Date(currentTime.getTime() + duration * 60000);

      // Check if slot end is within business hours
      if (slotEnd > endOfDay) {
        break;
      }

      // Check if slot is blocked
      const isBlocked = blockedSlots.some((blocked) => {
        return (
          (currentTime >= blocked.start && currentTime < blocked.end) ||
          (slotEnd > blocked.start && slotEnd <= blocked.end) ||
          (currentTime <= blocked.start && slotEnd >= blocked.end)
        );
      });

      if (!isBlocked) {
        // Check if slot is in the future (if it's today)
        const now = new Date();
        if (requestedDate.toDateString() !== today.toDateString() || currentTime > now) {
          availableSlots.push({
            start: new Date(currentTime),
            end: new Date(slotEnd),
            available: true,
          });
        }
      }

      // Move to next slot
      currentTime = new Date(currentTime.getTime() + slotDuration * 60000);
    }

    return availableSlots;
  }

  /**
   * Generate appointment number
   * Format: APPT-YYYYMMDD-XXXX
   * @returns {String} Appointment number
   */
  async generateAppointmentNumber() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}${month}${day}`;

    // Get count of appointments created today
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const count = await prisma.appointment.count({
      where: {
        createdAt: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    const sequence = String(count + 1).padStart(4, '0');
    return `APPT-${dateStr}-${sequence}`;
  }

  /**
   * Create new appointment
   * @param {String} userId - User ID
   * @param {Object} appointmentData - Appointment data
   * @returns {Object} Created appointment
   */
  async createAppointment(userId, appointmentData) {
    const { vehicleId, serviceIds, scheduledAt, notes, reminderPreference } = appointmentData;

    // Verify vehicle ownership
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
      include: {
        customer: true,
      },
    });

    if (!vehicle || vehicle.deletedAt) {
      throw new AppError('Vehicle not found', 404);
    }

    if (vehicle.customer.userId !== userId) {
      throw new AppError('You can only book appointments for your own vehicles', 403);
    }

    // Verify services exist and get their details
    const services = await prisma.service.findMany({
      where: {
        id: { in: serviceIds },
        isActive: true,
      },
    });

    if (services.length !== serviceIds.length) {
      throw new AppError('One or more services not found or inactive', 404);
    }

    // Calculate total cost and duration
    const estimatedCost = services.reduce((sum, service) => {
      return sum + parseFloat(service.basePrice);
    }, 0);

    const estimatedDuration = services.reduce((sum, service) => {
      return sum + service.duration;
    }, 0);

    // Check availability
    const scheduledDate = new Date(scheduledAt);
    const availableSlots = await this.checkAvailability(scheduledDate, estimatedDuration);

    const requestedTime = new Date(scheduledAt);
    const isAvailable = availableSlots.some((slot) => {
      return (
        requestedTime.getTime() === slot.start.getTime() &&
        slot.available
      );
    });

    if (!isAvailable) {
      throw new AppError('Selected time slot is not available', 409);
    }

    // Generate appointment number
    const appointmentNumber = await this.generateAppointmentNumber();

    // Create appointment with services in a transaction
    const appointment = await prisma.$transaction(async (tx) => {
      // Create appointment
      const newAppointment = await tx.appointment.create({
        data: {
          appointmentNumber,
          customerId: userId,
          vehicleId,
          scheduledAt: new Date(scheduledAt),
          status: 'PENDING',
          estimatedCost,
          estimatedDuration,
          notes,
        },
      });

      // Create appointment-service relationships
      const appointmentServices = await Promise.all(
        services.map((service) =>
          tx.appointmentService.create({
            data: {
              appointmentId: newAppointment.id,
              serviceId: service.id,
              quantity: 1,
              unitPrice: service.basePrice,
              totalPrice: service.basePrice,
            },
          })
        )
      );

      return newAppointment;
    });

    // Get full appointment details
    const fullAppointment = await this.getAppointmentById(appointment.id, userId, 'CUSTOMER');

    // TODO: Send confirmation notification
    // await notificationService.sendAppointmentConfirmation(userId, fullAppointment);

    return fullAppointment;
  }

  /**
   * Update appointment (reschedule)
   * @param {String} appointmentId - Appointment ID
   * @param {String} userId - User ID
   * @param {Object} updateData - Update data
   * @returns {Object} Updated appointment
   */
  async updateAppointment(appointmentId, userId, updateData) {
    // Get appointment and verify ownership
    const appointment = await this.getAppointmentById(appointmentId, userId, 'CUSTOMER');

    if (appointment.customerId !== userId) {
      throw new AppError('Not authorized to update this appointment', 403);
    }

    // Check if appointment can be updated
    if (['COMPLETED', 'CANCELLED'].includes(appointment.status)) {
      throw new AppError(`Cannot update ${appointment.status.toLowerCase()} appointment`, 400);
    }

    // If rescheduling, check availability
    if (updateData.scheduledAt) {
      const newScheduledAt = new Date(updateData.scheduledAt);
      const now = new Date();

      if (newScheduledAt < now) {
        throw new AppError('Cannot schedule appointment in the past', 400);
      }

      // Check availability for new time
      const duration = appointment.estimatedDuration || 60;
      const availableSlots = await this.checkAvailability(newScheduledAt, duration);

      const isAvailable = availableSlots.some((slot) => {
        return slot.start.getTime() === newScheduledAt.getTime() && slot.available;
      });

      if (!isAvailable) {
        throw new AppError('Selected time slot is not available', 409);
      }
    }

    // Prepare update data
    const dataToUpdate = {};
    if (updateData.scheduledAt) {
      dataToUpdate.scheduledAt = new Date(updateData.scheduledAt);
    }
    if (updateData.notes !== undefined) {
      dataToUpdate.notes = updateData.notes;
    }

    // Update appointment
    const updatedAppointment = await prisma.appointment.update({
      where: { id: appointmentId },
      data: dataToUpdate,
      include: {
        customer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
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
        staff: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    // TODO: Send update notification
    // await notificationService.sendAppointmentUpdate(userId, updatedAppointment);

    return updatedAppointment;
  }

  /**
   * Cancel appointment
   * @param {String} appointmentId - Appointment ID
   * @param {String} userId - User ID
   * @param {String} userRole - User role
   * @param {String} reason - Cancellation reason
   * @returns {Object} Cancelled appointment
   */
  async cancelAppointment(appointmentId, userId, userRole, reason) {
    // Get appointment
    const appointment = await this.getAppointmentById(appointmentId, userId, userRole);

    // Check permissions
    const isOwner = appointment.customerId === userId;
    const isStaff = ['STAFF', 'ADMIN', 'MANAGER'].includes(userRole);

    if (!isOwner && !isStaff) {
      throw new AppError('Not authorized to cancel this appointment', 403);
    }

    // Check if appointment can be cancelled
    if (appointment.status === 'COMPLETED') {
      throw new AppError('Cannot cancel completed appointment', 400);
    }

    if (appointment.status === 'CANCELLED') {
      throw new AppError('Appointment is already cancelled', 400);
    }

    // Update appointment status
    const cancelledAppointment = await prisma.appointment.update({
      where: { id: appointmentId },
      data: {
        status: 'CANCELLED',
        cancellationReason: reason || 'No reason provided',
        updatedAt: new Date(),
      },
      include: {
        customer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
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
        payments: true,
      },
    });

    // TODO: Handle refund if payment was made
    // if (cancelledAppointment.payments.some(p => p.status === 'COMPLETED')) {
    //   await paymentService.processRefund(appointmentId);
    // }

    // TODO: Send cancellation notification
    // await notificationService.sendAppointmentCancellation(appointment.customerId, cancelledAppointment);

    return cancelledAppointment;
  }

  /**
   * Update appointment status (Staff)
   * @param {String} appointmentId - Appointment ID
   * @param {String} staffId - Staff ID
   * @param {String} status - New status
   * @param {String} notes - Additional notes
   * @returns {Object} Updated appointment
   */
  async updateStatus(appointmentId, staffId, status, notes) {
    // Verify staff exists
    const staff = await prisma.staff.findUnique({
      where: { userId: staffId },
    });

    if (!staff) {
      throw new AppError('Staff profile not found', 404);
    }

    // Get appointment
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        customer: true,
        vehicle: true,
      },
    });

    if (!appointment || appointment.deletedAt) {
      throw new AppError('Appointment not found', 404);
    }

    // Validate status transition
    const validTransitions = {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['IN_PROGRESS', 'CANCELLED'],
      IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
      COMPLETED: [], // Cannot change from completed
      CANCELLED: [], // Cannot change from cancelled
    };

    if (!validTransitions[appointment.status]?.includes(status)) {
      throw new AppError(
        `Invalid status transition from ${appointment.status} to ${status}`,
        400
      );
    }

    // Update appointment
    const updateData = {
      status,
      updatedAt: new Date(),
    };

    if (notes) {
      updateData.internalNotes = notes;
    }

    if (status === 'IN_PROGRESS') {
      // Assign staff if not already assigned
      if (!appointment.staffId) {
        updateData.staffId = staff.id;
      }
    }

    if (status === 'COMPLETED') {
      updateData.completedAt = new Date();
    }

    const updatedAppointment = await prisma.appointment.update({
      where: { id: appointmentId },
      data: updateData,
      include: {
        customer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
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
        staff: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    // TODO: Send status update notification
    // await notificationService.sendStatusUpdate(appointment.customerId, updatedAppointment);

    return updatedAppointment;
  }

  /**
   * Assign staff to appointment
   * @param {String} appointmentId - Appointment ID
   * @param {String} staffUserId - Staff user ID
   * @returns {Object} Updated appointment
   */
  async assignStaff(appointmentId, staffUserId) {
    // Verify staff exists and is active
    const staff = await prisma.staff.findUnique({
      where: { userId: staffUserId },
      include: {
        user: true,
      },
    });

    if (!staff) {
      throw new AppError('Staff not found', 404);
    }

    if (!staff.user.isActive || !staff.isAvailable) {
      throw new AppError('Staff is not available', 400);
    }

    // Get appointment
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment || appointment.deletedAt) {
      throw new AppError('Appointment not found', 404);
    }

    // Update appointment
    const updatedAppointment = await prisma.appointment.update({
      where: { id: appointmentId },
      data: {
        staffId: staff.id,
      },
      include: {
        customer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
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
        staff: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    // TODO: Send notification to staff
    // await notificationService.sendStaffAssignment(staffUserId, updatedAppointment);

    return updatedAppointment;
  }

  /**
   * Add mechanic notes
   * @param {String} appointmentId - Appointment ID
   * @param {String} staffId - Staff user ID
   * @param {String} notes - Mechanic notes
   * @returns {Object} Updated appointment
   */
  async addMechanicNotes(appointmentId, staffId, notes) {
    // Verify staff
    const staff = await prisma.staff.findUnique({
      where: { userId: staffId },
    });

    if (!staff) {
      throw new AppError('Staff profile not found', 404);
    }

    // Get appointment
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment || appointment.deletedAt) {
      throw new AppError('Appointment not found', 404);
    }

    // Verify staff is assigned or has permission
    if (appointment.staffId && appointment.staffId !== staff.id) {
      throw new AppError('You are not assigned to this appointment', 403);
    }

    // Update appointment
    const updatedAppointment = await prisma.appointment.update({
      where: { id: appointmentId },
      data: {
        internalNotes: notes,
      },
      include: {
        customer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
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
        staff: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return updatedAppointment;
  }

  /**
   * Complete appointment
   * @param {String} appointmentId - Appointment ID
   * @param {String} staffId - Staff user ID
   * @param {Object} completionData - Completion data (actualCost, notes, mileage)
   * @returns {Object} Completed appointment
   */
  async completeAppointment(appointmentId, staffId, completionData) {
    const { actualCost, notes, mileage } = completionData;

    // Verify staff
    const staff = await prisma.staff.findUnique({
      where: { userId: staffId },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!staff) {
      throw new AppError('Staff profile not found', 404);
    }

    // Get appointment
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        vehicle: true,
        services: {
          include: {
            service: true,
          },
        },
      },
    });

    if (!appointment || appointment.deletedAt) {
      throw new AppError('Appointment not found', 404);
    }

    // Check if already completed
    if (appointment.status === 'COMPLETED') {
      throw new AppError('Appointment is already completed', 400);
    }

    // Use transaction to update appointment and create service history
    const result = await prisma.$transaction(async (tx) => {
      // Update appointment
      const completedAppointment = await tx.appointment.update({
        where: { id: appointmentId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
          actualCost: actualCost || appointment.estimatedCost,
          internalNotes: notes || appointment.internalNotes,
          staffId: staff.id,
        },
        include: {
          customer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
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
          staff: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
      });

      // Create service history records for each service
      const currentMileage = mileage || appointment.vehicle.mileage;
      const serviceHistoryRecords = await Promise.all(
        appointment.services.map((as) =>
          tx.serviceHistory.create({
            data: {
              vehicleId: appointment.vehicleId,
              serviceId: as.serviceId,
              appointmentId: appointment.id,
              servicedAt: new Date(),
              mileageAtService: currentMileage,
              cost: as.totalPrice,
              performedBy: `${staff.user.firstName} ${staff.user.lastName}`,
              notes: notes,
            },
          })
        )
      );

      // Update vehicle mileage if provided
      if (mileage && mileage > appointment.vehicle.mileage) {
        await tx.vehicle.update({
          where: { id: appointment.vehicleId },
          data: { mileage },
        });
      }

      // Mark appointment services as completed
      await tx.appointmentService.updateMany({
        where: { appointmentId: appointment.id },
        data: { isCompleted: true },
      });

      return completedAppointment;
    });

    // TODO: Send completion notification and request review
    // await notificationService.sendAppointmentCompletion(appointment.customerId, result);
    // await notificationService.requestReview(appointment.customerId, appointmentId);

    return result;
  }

  /**
   * Get appointments by date (for calendar view)
   * @param {Date} date - Date to get appointments for
   * @returns {Array} Appointments for the date
   */
  async getAppointmentsByDate(date) {
    const targetDate = new Date(date);
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const appointments = await prisma.appointment.findMany({
      where: {
        scheduledAt: {
          gte: startOfDay,
          lte: endOfDay,
        },
        deletedAt: null,
      },
      include: {
        customer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
        vehicle: {
          include: {
            make: true,
            model: true,
          },
        },
        services: {
          include: {
            service: {
              select: {
                id: true,
                name: true,
                duration: true,
              },
            },
          },
        },
        staff: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: { scheduledAt: 'asc' },
    });

    return appointments;
  }
}

module.exports = new AppointmentService();
