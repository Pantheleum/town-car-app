/**
 * User Service
 * Handles all user management business logic
 */

const { prisma } = require('../../config/database');
const AppError = require('../../utils/AppError');
const logger = require('../../config/logger');
const path = require('path');
const fs = require('fs').promises;

class UserService {
  /**
   * Get user profile
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User profile
   */
  async getProfile(userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          phone: true,
          firstName: true,
          lastName: true,
          role: true,
          isActive: true,
          isVerified: true,
          loyaltyPoints: true,
          profileImage: true,
          lastLoginAt: true,
          createdAt: true,
          updatedAt: true,
          customer: {
            include: {
              vehicles: {
                where: { isActive: true },
                select: { id: true, make: true, model: true, year: true, licensePlate: true },
              },
            },
          },
          _count: {
            select: {
              appointments: true,
            },
          },
        },
      });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      // Calculate additional profile data
      const profile = {
        ...user,
        vehiclesCount: user.customer?.vehicles?.length || 0,
        appointmentsCount: user._count.appointments,
        vehicles: user.customer?.vehicles || [],
      };

      delete profile._count;
      delete profile.customer;

      return profile;
    } catch (error) {
      logger.error('Error getting user profile:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   * @param {string} userId - User ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated user profile
   */
  async updateProfile(userId, updateData) {
    try {
      const { firstName, lastName, phone, email } = updateData;

      // Check if email is being changed and if it's unique
      if (email) {
        const existingUser = await prisma.user.findUnique({
          where: { email },
        });

        if (existingUser && existingUser.id !== userId) {
          throw new AppError('Email already in use', 400);
        }
      }

      // Check if phone is being changed and if it's unique
      if (phone) {
        const existingUser = await prisma.user.findFirst({
          where: { phone },
        });

        if (existingUser && existingUser.id !== userId) {
          throw new AppError('Phone number already in use', 400);
        }
      }

      // Update user
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          ...(firstName && { firstName }),
          ...(lastName && { lastName }),
          ...(phone && { phone }),
          ...(email && { email }),
        },
        select: {
          id: true,
          email: true,
          phone: true,
          firstName: true,
          lastName: true,
          role: true,
          profileImage: true,
          loyaltyPoints: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      logger.info('User profile updated', { userId });
      return updatedUser;
    } catch (error) {
      logger.error('Error updating user profile:', error);
      throw error;
    }
  }

  /**
   * Upload profile image
   * @param {string} userId - User ID
   * @param {Object} file - Uploaded file
   * @returns {Promise<Object>} Image URL
   */
  async uploadProfileImage(userId, file) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { profileImage: true },
      });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      // Delete old image if exists
      if (user.profileImage) {
        const oldImagePath = path.join(process.cwd(), user.profileImage);
        try {
          await fs.unlink(oldImagePath);
        } catch (err) {
          logger.warn('Could not delete old profile image:', err.message);
        }
      }

      // Generate relative URL for the uploaded file
      const imageUrl = `/uploads/profiles/${file.filename}`;

      // Update user with new image URL
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { profileImage: imageUrl },
        select: {
          id: true,
          profileImage: true,
        },
      });

      logger.info('Profile image uploaded', { userId, imageUrl });
      return { imageUrl: updatedUser.profileImage };
    } catch (error) {
      // Delete uploaded file if database update fails
      if (file && file.path) {
        try {
          await fs.unlink(file.path);
        } catch (unlinkError) {
          logger.warn('Could not delete uploaded file:', unlinkError.message);
        }
      }

      logger.error('Error uploading profile image:', error);
      throw error;
    }
  }

  /**
   * Get all users with filters (Admin)
   * @param {Object} filters - Filter options
   * @returns {Promise<Object>} Users with pagination
   */
  async getAllUsers(filters = {}) {
    try {
      const {
        page = 1,
        limit = 50,
        role,
        isActive,
        search,
        sortBy = 'createdAt',
        sortOrder = 'desc',
      } = filters;

      const skip = (page - 1) * limit;
      const where = {};

      if (role) {
        where.role = role;
      }

      if (isActive !== undefined) {
        where.isActive = isActive === 'true' || isActive === true;
      }

      if (search) {
        where.OR = [
          { email: { contains: search, mode: 'insensitive' } },
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search } },
        ];
      }

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: { [sortBy]: sortOrder },
          select: {
            id: true,
            email: true,
            phone: true,
            firstName: true,
            lastName: true,
            role: true,
            isActive: true,
            isVerified: true,
            loyaltyPoints: true,
            profileImage: true,
            lastLoginAt: true,
            createdAt: true,
            _count: {
              select: {
                appointments: true,
              },
            },
          },
        }),
        prisma.user.count({ where }),
      ]);

      return {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('Error getting all users:', error);
      throw error;
    }
  }

  /**
   * Get user by ID with full details (Admin)
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User details
   */
  async getUserById(userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          customer: {
            include: {
              vehicles: {
                include: {
                  make: true,
                  model: true,
                },
              },
            },
          },
          appointments: {
            take: 10,
            orderBy: { scheduledAt: 'desc' },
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
          _count: {
            select: {
              appointments: true,
              notifications: true,
            },
          },
        },
      });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      // Remove sensitive data
      delete user.passwordHash;

      return user;
    } catch (error) {
      logger.error('Error getting user by ID:', error);
      throw error;
    }
  }

  /**
   * Update user status (Admin)
   * @param {string} userId - User ID
   * @param {string} status - New status (ACTIVE, INACTIVE, SUSPENDED)
   * @param {string} reason - Reason for status change
   * @returns {Promise<Object>} Updated user
   */
  async updateUserStatus(userId, status, reason = null) {
    try {
      const validStatuses = ['ACTIVE', 'INACTIVE', 'SUSPENDED'];
      if (!validStatuses.includes(status)) {
        throw new AppError('Invalid status. Must be ACTIVE, INACTIVE, or SUSPENDED', 400);
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      // Map status to isActive boolean
      const isActive = status === 'ACTIVE';

      // If suspending, cancel pending appointments
      if (status === 'SUSPENDED') {
        await prisma.appointment.updateMany({
          where: {
            customerId: userId,
            status: {
              in: ['PENDING', 'CONFIRMED'],
            },
          },
          data: {
            status: 'CANCELLED',
            cancellationReason: reason || 'Account suspended',
          },
        });
      }

      // Update user status
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          isActive,
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          isActive: true,
          updatedAt: true,
        },
      });

      // Send notification
      const notificationService = require('../notifications/notificationService');
      await notificationService.createNotification(userId, {
        type: 'GENERAL',
        title: 'Account Status Update',
        message: `Your account status has been updated to ${status}${reason ? `. Reason: ${reason}` : ''}`,
      });

      logger.info('User status updated', { userId, status, reason });
      return updatedUser;
    } catch (error) {
      logger.error('Error updating user status:', error);
      throw error;
    }
  }

  /**
   * Delete user (Admin - soft delete)
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteUser(userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      // Prevent deletion of admin users
      if (user.role === 'ADMIN') {
        throw new AppError('Cannot delete admin users', 403);
      }

      // Soft delete: anonymize and mark as deleted
      const deletedEmail = `deleted_${userId}@deleted.com`;

      const deletedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          email: deletedEmail,
          phone: null,
          isActive: false,
          deletedAt: new Date(),
        },
        select: {
          id: true,
          email: true,
          deletedAt: true,
        },
      });

      logger.info('User soft deleted', { userId });
      return { success: true, deletedUser };
    } catch (error) {
      logger.error('Error deleting user:', error);
      throw error;
    }
  }

  /**
   * Get user statistics (Admin)
   * @returns {Promise<Object>} User statistics
   */
  async getUserStats() {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const [
        totalUsers,
        activeUsers,
        inactiveUsers,
        roleBreakdown,
        newUsersThisMonth,
      ] = await Promise.all([
        // Total users
        prisma.user.count(),

        // Active users
        prisma.user.count({
          where: { isActive: true },
        }),

        // Inactive users
        prisma.user.count({
          where: { isActive: false },
        }),

        // Role breakdown
        prisma.user.groupBy({
          by: ['role'],
          _count: true,
        }),

        // New users this month
        prisma.user.count({
          where: {
            createdAt: {
              gte: startOfMonth,
            },
          },
        }),
      ]);

      // Format role breakdown
      const roleStats = {};
      roleBreakdown.forEach(item => {
        roleStats[item.role] = item._count;
      });

      // Get top customers by appointment count
      const topCustomers = await prisma.user.findMany({
        where: {
          role: 'CUSTOMER',
          isActive: true,
        },
        take: 10,
        orderBy: {
          appointments: {
            _count: 'desc',
          },
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          loyaltyPoints: true,
          _count: {
            select: {
              appointments: true,
            },
          },
        },
      });

      return {
        totalUsers,
        activeUsers,
        inactiveUsers,
        roleBreakdown: roleStats,
        newUsersThisMonth,
        topCustomers: topCustomers.map(customer => ({
          ...customer,
          appointmentsCount: customer._count.appointments,
          _count: undefined,
        })),
      };
    } catch (error) {
      logger.error('Error getting user stats:', error);
      throw error;
    }
  }
}

module.exports = new UserService();
