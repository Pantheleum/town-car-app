const { prisma } = require('../../config/database');
const AppError = require('../../utils/AppError');
const Pagination = require('../../utils/pagination');

/**
 * Service Catalog Service
 * Handles all service catalog-related business logic
 */
class ServiceService {
  /**
   * Get all services with filters
   * @param {Object} filters - Filter options
   * @param {Number} page - Page number
   * @param {Number} limit - Items per page
   * @returns {Object} Paginated services
   */
  async getAllServices(filters = {}, page = 1, limit = 10) {
    const where = {};

    // Apply filters
    if (filters.category) {
      where.category = filters.category;
    }

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive === 'true' || filters.isActive === true;
    }

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.minPrice) {
      where.basePrice = { ...where.basePrice, gte: parseFloat(filters.minPrice) };
    }

    if (filters.maxPrice) {
      where.basePrice = { ...where.basePrice, lte: parseFloat(filters.maxPrice) };
    }

    const result = await Pagination.paginate('service', {
      page,
      limit,
      where,
      include: {
        _count: {
          select: {
            appointmentServices: true,
            serviceHistory: true,
          },
        },
      },
      orderBy: filters.orderBy === 'price' ? { basePrice: 'asc' } :
                filters.orderBy === 'popularity' ? { popularityScore: 'desc' } :
                { createdAt: 'desc' },
    });

    return result;
  }

  /**
   * Get service by ID
   * @param {String} serviceId - Service ID
   * @returns {Object} Service details
   */
  async getServiceById(serviceId) {
    const service = await prisma.service.findUnique({
      where: { id: serviceId },
      include: {
        _count: {
          select: {
            appointmentServices: true,
            serviceHistory: true,
          },
        },
      },
    });

    if (!service) {
      throw new AppError('Service not found', 404);
    }

    return service;
  }

  /**
   * Get services by category
   * @param {String} category - Service category
   * @param {Number} page - Page number
   * @param {Number} limit - Items per page
   * @returns {Object} Paginated services
   */
  async getServicesByCategory(category, page = 1, limit = 10) {
    const result = await Pagination.paginate('service', {
      page,
      limit,
      where: {
        category,
        isActive: true,
      },
      orderBy: { popularityScore: 'desc' },
    });

    return result;
  }

  /**
   * Create new service (Admin only)
   * @param {Object} serviceData - Service data
   * @returns {Object} Created service
   */
  async createService(serviceData) {
    const {
      name,
      description,
      category,
      basePrice,
      duration,
      requiresInspection,
      warrantyDuration,
      imageUrl,
    } = serviceData;

    // Check if service with same name exists
    const existingService = await prisma.service.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
      },
    });

    if (existingService) {
      throw new AppError('A service with this name already exists', 409);
    }

    // Create service
    const service = await prisma.service.create({
      data: {
        name,
        description,
        category,
        basePrice: parseFloat(basePrice),
        duration: parseInt(duration),
        requiresInspection: requiresInspection || false,
        warrantyDuration: warrantyDuration ? parseInt(warrantyDuration) : null,
        imageUrl,
        popularityScore: 0,
      },
    });

    return service;
  }

  /**
   * Update service (Admin only)
   * @param {String} serviceId - Service ID
   * @param {Object} updateData - Update data
   * @returns {Object} Updated service
   */
  async updateService(serviceId, updateData) {
    // Check if service exists
    const existingService = await this.getServiceById(serviceId);

    // Check if updating name to an existing name
    if (updateData.name && updateData.name !== existingService.name) {
      const duplicateService = await prisma.service.findFirst({
        where: {
          name: { equals: updateData.name, mode: 'insensitive' },
          id: { not: serviceId },
        },
      });

      if (duplicateService) {
        throw new AppError('A service with this name already exists', 409);
      }
    }

    // Prepare update data
    const dataToUpdate = {};

    const allowedFields = [
      'name',
      'description',
      'category',
      'basePrice',
      'duration',
      'requiresInspection',
      'warrantyDuration',
      'imageUrl',
      'isActive',
    ];

    allowedFields.forEach((field) => {
      if (updateData[field] !== undefined) {
        if (field === 'basePrice') {
          dataToUpdate[field] = parseFloat(updateData[field]);
        } else if (field === 'duration' || field === 'warrantyDuration') {
          dataToUpdate[field] = updateData[field] ? parseInt(updateData[field]) : null;
        } else {
          dataToUpdate[field] = updateData[field];
        }
      }
    });

    // Update service
    const service = await prisma.service.update({
      where: { id: serviceId },
      data: dataToUpdate,
    });

    return service;
  }

  /**
   * Delete service (soft delete - set isActive to false)
   * @param {String} serviceId - Service ID
   * @returns {Object} Deleted service
   */
  async deleteService(serviceId) {
    // Check if service exists
    await this.getServiceById(serviceId);

    // Check if service has any pending appointments
    const pendingAppointments = await prisma.appointmentService.count({
      where: {
        serviceId,
        appointment: {
          status: {
            in: ['PENDING', 'CONFIRMED', 'IN_PROGRESS'],
          },
        },
      },
    });

    if (pendingAppointments > 0) {
      throw new AppError(
        'Cannot delete service with pending appointments. Please complete or cancel them first.',
        400
      );
    }

    // Soft delete by setting isActive to false
    const service = await prisma.service.update({
      where: { id: serviceId },
      data: { isActive: false },
    });

    return service;
  }

  /**
   * Get popular services
   * @param {Number} limit - Number of services to return
   * @returns {Array} Popular services
   */
  async getPopularServices(limit = 10) {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: { popularityScore: 'desc' },
      take: parseInt(limit),
      include: {
        _count: {
          select: {
            appointmentServices: true,
          },
        },
      },
    });

    return services;
  }

  /**
   * Search services by name or description
   * @param {String} query - Search query
   * @param {Number} page - Page number
   * @param {Number} limit - Items per page
   * @returns {Object} Paginated search results
   */
  async searchServices(query, page = 1, limit = 10) {
    const result = await Pagination.paginate('service', {
      page,
      limit,
      where: {
        isActive: true,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      },
      orderBy: { popularityScore: 'desc' },
    });

    return result;
  }

  /**
   * Get all service categories
   * @returns {Array} Service categories with counts
   */
  async getServiceCategories() {
    const services = await prisma.service.groupBy({
      by: ['category'],
      where: { isActive: true },
      _count: {
        category: true,
      },
      orderBy: {
        _count: {
          category: 'desc',
        },
      },
    });

    return services.map((s) => ({
      category: s.category,
      count: s._count.category,
    }));
  }

  /**
   * Increment service popularity score
   * @param {String} serviceId - Service ID
   * @returns {Object} Updated service
   */
  async incrementPopularity(serviceId) {
    const service = await prisma.service.update({
      where: { id: serviceId },
      data: {
        popularityScore: {
          increment: 1,
        },
      },
    });

    return service;
  }

  /**
   * Get service packages
   * @param {Object} filters - Filter options
   * @param {Number} page - Page number
   * @param {Number} limit - Items per page
   * @returns {Object} Paginated service packages
   */
  async getServicePackages(filters = {}, page = 1, limit = 10) {
    const where = {};

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive === 'true' || filters.isActive === true;
    }

    // Check if package is valid (not expired)
    if (filters.validOnly === 'true') {
      const now = new Date();
      where.OR = [
        { validUntil: null },
        { validUntil: { gte: now } },
      ];
      where.OR.push(
        { validFrom: null },
        { validFrom: { lte: now } }
      );
    }

    const result = await Pagination.paginate('servicePackage', {
      page,
      limit,
      where,
      include: {
        services: {
          include: {
            service: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return result;
  }

  /**
   * Get service package by ID
   * @param {String} packageId - Package ID
   * @returns {Object} Package details
   */
  async getServicePackageById(packageId) {
    const servicePackage = await prisma.servicePackage.findUnique({
      where: { id: packageId },
      include: {
        services: {
          include: {
            service: true,
          },
          orderBy: { displayOrder: 'asc' },
        },
      },
    });

    if (!servicePackage) {
      throw new AppError('Service package not found', 404);
    }

    return servicePackage;
  }

  /**
   * Create service package (Admin only)
   * @param {Object} packageData - Package data
   * @returns {Object} Created package
   */
  async createServicePackage(packageData) {
    const {
      name,
      description,
      totalPrice,
      discountPercent,
      validFrom,
      validUntil,
      imageUrl,
      services,
    } = packageData;

    // Validate services array
    if (!services || services.length === 0) {
      throw new AppError('Service package must include at least one service', 400);
    }

    // Create package with services
    const servicePackage = await prisma.servicePackage.create({
      data: {
        name,
        description,
        totalPrice: parseFloat(totalPrice),
        discountPercent: discountPercent ? parseFloat(discountPercent) : null,
        validFrom: validFrom ? new Date(validFrom) : null,
        validUntil: validUntil ? new Date(validUntil) : null,
        imageUrl,
        services: {
          create: services.map((s, index) => ({
            serviceId: s.serviceId,
            quantity: s.quantity || 1,
            customPrice: s.customPrice ? parseFloat(s.customPrice) : null,
            isOptional: s.isOptional || false,
            displayOrder: index,
          })),
        },
      },
      include: {
        services: {
          include: {
            service: true,
          },
        },
      },
    });

    return servicePackage;
  }

  /**
   * Update service package (Admin only)
   * @param {String} packageId - Package ID
   * @param {Object} updateData - Update data
   * @returns {Object} Updated package
   */
  async updateServicePackage(packageId, updateData) {
    // Check if package exists
    await this.getServicePackageById(packageId);

    const dataToUpdate = {};

    const allowedFields = [
      'name',
      'description',
      'totalPrice',
      'discountPercent',
      'validFrom',
      'validUntil',
      'imageUrl',
      'isActive',
    ];

    allowedFields.forEach((field) => {
      if (updateData[field] !== undefined) {
        if (field === 'totalPrice' || field === 'discountPercent') {
          dataToUpdate[field] = parseFloat(updateData[field]);
        } else if (field === 'validFrom' || field === 'validUntil') {
          dataToUpdate[field] = updateData[field] ? new Date(updateData[field]) : null;
        } else {
          dataToUpdate[field] = updateData[field];
        }
      }
    });

    const servicePackage = await prisma.servicePackage.update({
      where: { id: packageId },
      data: dataToUpdate,
      include: {
        services: {
          include: {
            service: true,
          },
        },
      },
    });

    return servicePackage;
  }

  /**
   * Delete service package (Admin only)
   * @param {String} packageId - Package ID
   * @returns {Object} Deleted package
   */
  async deleteServicePackage(packageId) {
    // Check if package exists
    await this.getServicePackageById(packageId);

    // Soft delete
    const servicePackage = await prisma.servicePackage.update({
      where: { id: packageId },
      data: { isActive: false },
    });

    return servicePackage;
  }
}

module.exports = new ServiceService();
