const { prisma } = require('../../config/database');
const AppError = require('../../utils/AppError');
const Pagination = require('../../utils/pagination');

/**
 * Vehicle Service
 * Handles all vehicle-related business logic
 */
class VehicleService {
  /**
   * Get all vehicles with filters (Admin/Staff)
   * @param {Object} filters - Filter options
   * @param {Number} page - Page number
   * @param {Number} limit - Items per page
   * @returns {Object} Paginated vehicles
   */
  async getAllVehicles(filters = {}, page = 1, limit = 10) {
    const where = { deletedAt: null };

    // Apply filters
    if (filters.customerId) {
      where.customerId = filters.customerId;
    }

    if (filters.makeId) {
      where.makeId = filters.makeId;
    }

    if (filters.modelId) {
      where.modelId = filters.modelId;
    }

    if (filters.year) {
      where.year = parseInt(filters.year);
    }

    if (filters.search) {
      where.OR = [
        { licensePlate: { contains: filters.search, mode: 'insensitive' } },
        { vin: { contains: filters.search, mode: 'insensitive' } },
        { nickname: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive === 'true' || filters.isActive === true;
    }

    const result = await Pagination.paginate('vehicle', {
      page,
      limit,
      where,
      include: {
        customer: {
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
        make: true,
        model: true,
        _count: {
          select: {
            appointments: true,
            serviceHistory: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return result;
  }

  /**
   * Get vehicles for a specific user
   * @param {String} userId - User ID
   * @returns {Array} User's vehicles
   */
  async getMyVehicles(userId) {
    // Get customer record
    const customer = await prisma.customer.findUnique({
      where: { userId },
    });

    if (!customer) {
      throw new AppError('Customer profile not found', 404);
    }

    const vehicles = await prisma.vehicle.findMany({
      where: {
        customerId: customer.id,
        deletedAt: null,
      },
      include: {
        make: true,
        model: true,
        _count: {
          select: {
            appointments: true,
            serviceHistory: true,
            maintenanceReminders: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return vehicles;
  }

  /**
   * Get vehicle by ID
   * @param {String} vehicleId - Vehicle ID
   * @param {String} userId - User ID (for ownership verification)
   * @param {String} userRole - User role
   * @returns {Object} Vehicle details
   */
  async getVehicleById(vehicleId, userId, userRole) {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
      include: {
        customer: {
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
        make: true,
        model: true,
        _count: {
          select: {
            appointments: true,
            serviceHistory: true,
            maintenanceReminders: true,
            documents: true,
          },
        },
      },
    });

    if (!vehicle || vehicle.deletedAt) {
      throw new AppError('Vehicle not found', 404);
    }

    // Check ownership for customers
    if (userRole === 'CUSTOMER' && vehicle.customer.userId !== userId) {
      throw new AppError('Not authorized to access this vehicle', 403);
    }

    return vehicle;
  }

  /**
   * Add new vehicle
   * @param {String} userId - User ID
   * @param {Object} vehicleData - Vehicle data
   * @returns {Object} Created vehicle
   */
  async addVehicle(userId, vehicleData) {
    const {
      makeId,
      modelId,
      vin,
      licensePlate,
      year,
      color,
      mileage,
      fuelType,
      transmissionType,
      engineSize,
      nickname,
      purchaseDate,
      insuranceProvider,
      insurancePolicyNumber,
      insuranceExpiryDate,
      insuranceStatus,
      registrationNumber,
      registrationExpiry,
      notes,
    } = vehicleData;

    // Get customer record
    const customer = await prisma.customer.findUnique({
      where: { userId },
    });

    if (!customer) {
      // Create customer profile if it doesn't exist
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      const newCustomer = await prisma.customer.create({
        data: {
          userId: user.id,
        },
      });

      customer = newCustomer;
    }

    // Check if license plate already exists
    if (licensePlate) {
      const existingVehicle = await prisma.vehicle.findFirst({
        where: {
          licensePlate,
          deletedAt: null,
        },
      });

      if (existingVehicle) {
        throw new AppError('A vehicle with this license plate already exists', 409);
      }
    }

    // Check if VIN already exists
    if (vin) {
      const existingVehicle = await prisma.vehicle.findFirst({
        where: {
          vin,
          deletedAt: null,
        },
      });

      if (existingVehicle) {
        throw new AppError('A vehicle with this VIN already exists', 409);
      }
    }

    // Verify make and model exist
    const make = await prisma.vehicleMake.findUnique({
      where: { id: makeId },
    });

    if (!make) {
      throw new AppError('Vehicle make not found', 404);
    }

    const model = await prisma.vehicleModel.findUnique({
      where: { id: modelId },
    });

    if (!model) {
      throw new AppError('Vehicle model not found', 404);
    }

    // Create vehicle
    const vehicle = await prisma.vehicle.create({
      data: {
        customerId: customer.id,
        makeId,
        modelId,
        vin,
        licensePlate,
        year: parseInt(year),
        color,
        mileage: parseInt(mileage) || 0,
        fuelType,
        transmissionType,
        engineSize,
        nickname,
        purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
        insuranceProvider,
        insurancePolicyNumber,
        insuranceExpiryDate: insuranceExpiryDate ? new Date(insuranceExpiryDate) : null,
        insuranceStatus: insuranceStatus || 'ACTIVE',
        registrationNumber,
        registrationExpiry: registrationExpiry ? new Date(registrationExpiry) : null,
        notes,
      },
      include: {
        make: true,
        model: true,
        customer: {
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

    return vehicle;
  }

  /**
   * Update vehicle
   * @param {String} vehicleId - Vehicle ID
   * @param {String} userId - User ID
   * @param {String} userRole - User role
   * @param {Object} updateData - Update data
   * @returns {Object} Updated vehicle
   */
  async updateVehicle(vehicleId, userId, userRole, updateData) {
    // Get vehicle and check ownership
    const vehicle = await this.getVehicleById(vehicleId, userId, userRole);

    // Check for duplicate license plate
    if (updateData.licensePlate && updateData.licensePlate !== vehicle.licensePlate) {
      const existingVehicle = await prisma.vehicle.findFirst({
        where: {
          licensePlate: updateData.licensePlate,
          deletedAt: null,
          id: { not: vehicleId },
        },
      });

      if (existingVehicle) {
        throw new AppError('A vehicle with this license plate already exists', 409);
      }
    }

    // Check for duplicate VIN
    if (updateData.vin && updateData.vin !== vehicle.vin) {
      const existingVehicle = await prisma.vehicle.findFirst({
        where: {
          vin: updateData.vin,
          deletedAt: null,
          id: { not: vehicleId },
        },
      });

      if (existingVehicle) {
        throw new AppError('A vehicle with this VIN already exists', 409);
      }
    }

    // Prepare update data
    const dataToUpdate = {};

    // Only update allowed fields
    const allowedFields = [
      'makeId',
      'modelId',
      'vin',
      'licensePlate',
      'year',
      'color',
      'mileage',
      'fuelType',
      'transmissionType',
      'engineSize',
      'nickname',
      'purchaseDate',
      'insuranceProvider',
      'insurancePolicyNumber',
      'insuranceExpiryDate',
      'insuranceStatus',
      'registrationNumber',
      'registrationExpiry',
      'notes',
      'isActive',
    ];

    allowedFields.forEach((field) => {
      if (updateData[field] !== undefined) {
        if (field === 'year' || field === 'mileage') {
          dataToUpdate[field] = parseInt(updateData[field]);
        } else if (
          field === 'purchaseDate' ||
          field === 'insuranceExpiryDate' ||
          field === 'registrationExpiry'
        ) {
          dataToUpdate[field] = updateData[field] ? new Date(updateData[field]) : null;
        } else {
          dataToUpdate[field] = updateData[field];
        }
      }
    });

    // Update vehicle
    const updatedVehicle = await prisma.vehicle.update({
      where: { id: vehicleId },
      data: dataToUpdate,
      include: {
        make: true,
        model: true,
        customer: {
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

    return updatedVehicle;
  }

  /**
   * Delete vehicle (soft delete)
   * @param {String} vehicleId - Vehicle ID
   * @param {String} userId - User ID
   * @param {String} userRole - User role
   * @returns {Object} Deleted vehicle
   */
  async deleteVehicle(vehicleId, userId, userRole) {
    // Get vehicle and check ownership
    await this.getVehicleById(vehicleId, userId, userRole);

    // Check if vehicle has any pending appointments
    const pendingAppointments = await prisma.appointment.count({
      where: {
        vehicleId,
        status: {
          in: ['PENDING', 'CONFIRMED', 'IN_PROGRESS'],
        },
      },
    });

    if (pendingAppointments > 0) {
      throw new AppError(
        'Cannot delete vehicle with pending appointments. Please cancel or complete them first.',
        400
      );
    }

    // Soft delete
    const deletedVehicle = await prisma.vehicle.update({
      where: { id: vehicleId },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
    });

    return deletedVehicle;
  }

  /**
   * Get service history for a vehicle
   * @param {String} vehicleId - Vehicle ID
   * @param {String} userId - User ID
   * @param {String} userRole - User role
   * @returns {Array} Service history
   */
  async getServiceHistory(vehicleId, userId, userRole) {
    // Verify ownership
    await this.getVehicleById(vehicleId, userId, userRole);

    const serviceHistory = await prisma.serviceHistory.findMany({
      where: { vehicleId },
      include: {
        service: true,
      },
      orderBy: { servicedAt: 'desc' },
    });

    return serviceHistory;
  }

  /**
   * Update vehicle mileage
   * @param {String} vehicleId - Vehicle ID
   * @param {String} userId - User ID
   * @param {String} userRole - User role
   * @param {Number} mileage - New mileage
   * @returns {Object} Updated vehicle
   */
  async updateMileage(vehicleId, userId, userRole, mileage) {
    // Verify ownership
    const vehicle = await this.getVehicleById(vehicleId, userId, userRole);

    // Validate mileage
    const newMileage = parseInt(mileage);
    if (isNaN(newMileage) || newMileage < 0) {
      throw new AppError('Invalid mileage value', 400);
    }

    if (newMileage < vehicle.mileage) {
      throw new AppError('New mileage cannot be less than current mileage', 400);
    }

    // Update mileage
    const updatedVehicle = await prisma.vehicle.update({
      where: { id: vehicleId },
      data: { mileage: newMileage },
      include: {
        make: true,
        model: true,
      },
    });

    return updatedVehicle;
  }

  /**
   * Get vehicle makes
   * @returns {Array} Vehicle makes
   */
  async getVehicleMakes() {
    const makes = await prisma.vehicleMake.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { models: true },
        },
      },
    });

    return makes;
  }

  /**
   * Get vehicle models by make
   * @param {String} makeId - Make ID
   * @returns {Array} Vehicle models
   */
  async getVehicleModels(makeId) {
    const models = await prisma.vehicleModel.findMany({
      where: {
        makeId,
        isActive: true,
      },
      orderBy: [{ year: 'desc' }, { name: 'asc' }],
      include: {
        make: true,
      },
    });

    return models;
  }

  /**
   * Get maintenance reminders for a vehicle
   * @param {String} vehicleId - Vehicle ID
   * @param {String} userId - User ID
   * @param {String} userRole - User role
   * @returns {Array} Maintenance reminders
   */
  async getMaintenanceReminders(vehicleId, userId, userRole) {
    // Verify ownership
    await this.getVehicleById(vehicleId, userId, userRole);

    const reminders = await prisma.maintenanceReminder.findMany({
      where: {
        vehicleId,
        isCompleted: false,
      },
      orderBy: { dueDate: 'asc' },
    });

    return reminders;
  }
}

module.exports = new VehicleService();
