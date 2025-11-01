const vehicleService = require('../services/vehicles/vehicleService');
const ApiResponse = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Get all vehicles (Admin/Staff)
 * @route   GET /api/v1/vehicles
 * @access  Private (Admin/Staff)
 */
exports.getAllVehicles = asyncHandler(async (req, res) => {
  const { page, limit, ...filters } = req.query;

  const result = await vehicleService.getAllVehicles(
    filters,
    parseInt(page) || 1,
    parseInt(limit) || 10
  );

  return ApiResponse.paginated(
    res,
    result.data,
    result.pagination,
    'Vehicles retrieved successfully'
  );
});

/**
 * @desc    Get my vehicles
 * @route   GET /api/v1/vehicles/my-vehicles
 * @access  Private (Customer)
 */
exports.getMyVehicles = asyncHandler(async (req, res) => {
  const vehicles = await vehicleService.getMyVehicles(req.user.id);

  return ApiResponse.success(res, { vehicles }, 'Your vehicles retrieved successfully');
});

/**
 * @desc    Get vehicle by ID
 * @route   GET /api/v1/vehicles/:id
 * @access  Private
 */
exports.getVehicleById = asyncHandler(async (req, res) => {
  const vehicle = await vehicleService.getVehicleById(
    req.params.id,
    req.user.id,
    req.user.role
  );

  return ApiResponse.success(res, { vehicle }, 'Vehicle retrieved successfully');
});

/**
 * @desc    Add new vehicle
 * @route   POST /api/v1/vehicles
 * @access  Private (Customer)
 */
exports.addVehicle = asyncHandler(async (req, res) => {
  const vehicle = await vehicleService.addVehicle(req.user.id, req.body);

  return ApiResponse.created(res, { vehicle }, 'Vehicle added successfully');
});

/**
 * @desc    Update vehicle
 * @route   PUT /api/v1/vehicles/:id
 * @access  Private
 */
exports.updateVehicle = asyncHandler(async (req, res) => {
  const vehicle = await vehicleService.updateVehicle(
    req.params.id,
    req.user.id,
    req.user.role,
    req.body
  );

  return ApiResponse.success(res, { vehicle }, 'Vehicle updated successfully');
});

/**
 * @desc    Delete vehicle (soft delete)
 * @route   DELETE /api/v1/vehicles/:id
 * @access  Private
 */
exports.deleteVehicle = asyncHandler(async (req, res) => {
  await vehicleService.deleteVehicle(req.params.id, req.user.id, req.user.role);

  return ApiResponse.success(res, null, 'Vehicle deleted successfully');
});

/**
 * @desc    Get vehicle service history
 * @route   GET /api/v1/vehicles/:id/service-history
 * @access  Private
 */
exports.getServiceHistory = asyncHandler(async (req, res) => {
  const serviceHistory = await vehicleService.getServiceHistory(
    req.params.id,
    req.user.id,
    req.user.role
  );

  return ApiResponse.success(
    res,
    { serviceHistory },
    'Service history retrieved successfully'
  );
});

/**
 * @desc    Update vehicle mileage
 * @route   PATCH /api/v1/vehicles/:id/mileage
 * @access  Private
 */
exports.updateMileage = asyncHandler(async (req, res) => {
  const { mileage } = req.body;

  const vehicle = await vehicleService.updateMileage(
    req.params.id,
    req.user.id,
    req.user.role,
    mileage
  );

  return ApiResponse.success(res, { vehicle }, 'Mileage updated successfully');
});

/**
 * @desc    Get vehicle makes
 * @route   GET /api/v1/vehicles/makes
 * @access  Public
 */
exports.getVehicleMakes = asyncHandler(async (req, res) => {
  const makes = await vehicleService.getVehicleMakes();

  return ApiResponse.success(res, { makes }, 'Vehicle makes retrieved successfully');
});

/**
 * @desc    Get vehicle models by make
 * @route   GET /api/v1/vehicles/makes/:makeId/models
 * @access  Public
 */
exports.getVehicleModels = asyncHandler(async (req, res) => {
  const models = await vehicleService.getVehicleModels(req.params.makeId);

  return ApiResponse.success(res, { models }, 'Vehicle models retrieved successfully');
});

/**
 * @desc    Get maintenance reminders for a vehicle
 * @route   GET /api/v1/vehicles/:id/maintenance-reminders
 * @access  Private
 */
exports.getMaintenanceReminders = asyncHandler(async (req, res) => {
  const reminders = await vehicleService.getMaintenanceReminders(
    req.params.id,
    req.user.id,
    req.user.role
  );

  return ApiResponse.success(
    res,
    { reminders },
    'Maintenance reminders retrieved successfully'
  );
});
