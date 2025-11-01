const serviceService = require('../services/services/serviceService');
const ApiResponse = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Get all services
 * @route   GET /api/v1/services
 * @access  Public
 */
exports.getAllServices = asyncHandler(async (req, res) => {
  const { page, limit, ...filters } = req.query;

  const result = await serviceService.getAllServices(
    filters,
    parseInt(page) || 1,
    parseInt(limit) || 10
  );

  return ApiResponse.paginated(
    res,
    result.data,
    result.pagination,
    'Services retrieved successfully'
  );
});

/**
 * @desc    Get service by ID
 * @route   GET /api/v1/services/:id
 * @access  Public
 */
exports.getServiceById = asyncHandler(async (req, res) => {
  const service = await serviceService.getServiceById(req.params.id);

  return ApiResponse.success(res, { service }, 'Service retrieved successfully');
});

/**
 * @desc    Get services by category
 * @route   GET /api/v1/services/category/:category
 * @access  Public
 */
exports.getServicesByCategory = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;

  const result = await serviceService.getServicesByCategory(
    req.params.category,
    parseInt(page) || 1,
    parseInt(limit) || 10
  );

  return ApiResponse.paginated(
    res,
    result.data,
    result.pagination,
    'Services retrieved successfully'
  );
});

/**
 * @desc    Create new service
 * @route   POST /api/v1/services
 * @access  Private (Admin)
 */
exports.createService = asyncHandler(async (req, res) => {
  const service = await serviceService.createService(req.body);

  return ApiResponse.created(res, { service }, 'Service created successfully');
});

/**
 * @desc    Update service
 * @route   PUT /api/v1/services/:id
 * @access  Private (Admin)
 */
exports.updateService = asyncHandler(async (req, res) => {
  const service = await serviceService.updateService(req.params.id, req.body);

  return ApiResponse.success(res, { service }, 'Service updated successfully');
});

/**
 * @desc    Delete service (soft delete)
 * @route   DELETE /api/v1/services/:id
 * @access  Private (Admin)
 */
exports.deleteService = asyncHandler(async (req, res) => {
  await serviceService.deleteService(req.params.id);

  return ApiResponse.success(res, null, 'Service deleted successfully');
});

/**
 * @desc    Get popular services
 * @route   GET /api/v1/services/popular
 * @access  Public
 */
exports.getPopularServices = asyncHandler(async (req, res) => {
  const { limit } = req.query;

  const services = await serviceService.getPopularServices(parseInt(limit) || 10);

  return ApiResponse.success(res, { services }, 'Popular services retrieved successfully');
});

/**
 * @desc    Search services
 * @route   GET /api/v1/services/search
 * @access  Public
 */
exports.searchServices = asyncHandler(async (req, res) => {
  const { q, page, limit } = req.query;

  const result = await serviceService.searchServices(
    q,
    parseInt(page) || 1,
    parseInt(limit) || 10
  );

  return ApiResponse.paginated(
    res,
    result.data,
    result.pagination,
    'Search results retrieved successfully'
  );
});

/**
 * @desc    Get service categories
 * @route   GET /api/v1/services/categories
 * @access  Public
 */
exports.getServiceCategories = asyncHandler(async (req, res) => {
  const categories = await serviceService.getServiceCategories();

  return ApiResponse.success(res, { categories }, 'Service categories retrieved successfully');
});

/**
 * @desc    Get service packages
 * @route   GET /api/v1/services/packages
 * @access  Public
 */
exports.getServicePackages = asyncHandler(async (req, res) => {
  const { page, limit, ...filters } = req.query;

  const result = await serviceService.getServicePackages(
    filters,
    parseInt(page) || 1,
    parseInt(limit) || 10
  );

  return ApiResponse.paginated(
    res,
    result.data,
    result.pagination,
    'Service packages retrieved successfully'
  );
});

/**
 * @desc    Get service package by ID
 * @route   GET /api/v1/services/packages/:id
 * @access  Public
 */
exports.getServicePackageById = asyncHandler(async (req, res) => {
  const servicePackage = await serviceService.getServicePackageById(req.params.id);

  return ApiResponse.success(res, { package: servicePackage }, 'Service package retrieved successfully');
});

/**
 * @desc    Create service package
 * @route   POST /api/v1/services/packages
 * @access  Private (Admin)
 */
exports.createServicePackage = asyncHandler(async (req, res) => {
  const servicePackage = await serviceService.createServicePackage(req.body);

  return ApiResponse.created(res, { package: servicePackage }, 'Service package created successfully');
});

/**
 * @desc    Update service package
 * @route   PUT /api/v1/services/packages/:id
 * @access  Private (Admin)
 */
exports.updateServicePackage = asyncHandler(async (req, res) => {
  const servicePackage = await serviceService.updateServicePackage(req.params.id, req.body);

  return ApiResponse.success(res, { package: servicePackage }, 'Service package updated successfully');
});

/**
 * @desc    Delete service package
 * @route   DELETE /api/v1/services/packages/:id
 * @access  Private (Admin)
 */
exports.deleteServicePackage = asyncHandler(async (req, res) => {
  await serviceService.deleteServicePackage(req.params.id);

  return ApiResponse.success(res, null, 'Service package deleted successfully');
});
