const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const {
  createVehicleValidation,
  updateVehicleValidation,
  vehicleIdValidation,
  updateMileageValidation,
  getVehiclesQueryValidation,
  makeIdValidation,
} = require('../validators/vehicleValidator');

/**
 * Vehicle Management Routes
 */

// Public routes
router.get('/makes', optionalAuth, vehicleController.getVehicleMakes);
router.get('/makes/:makeId/models', makeIdValidation, vehicleController.getVehicleModels);

// Protected routes - Customer
router.get('/my-vehicles', protect, vehicleController.getMyVehicles);

router.post('/', protect, createVehicleValidation, vehicleController.addVehicle);

router.get('/:id', protect, vehicleIdValidation, vehicleController.getVehicleById);

router.put('/:id', protect, updateVehicleValidation, vehicleController.updateVehicle);

router.delete('/:id', protect, vehicleIdValidation, vehicleController.deleteVehicle);

router.get(
  '/:id/service-history',
  protect,
  vehicleIdValidation,
  vehicleController.getServiceHistory
);

router.patch('/:id/mileage', protect, updateMileageValidation, vehicleController.updateMileage);

router.get(
  '/:id/maintenance-reminders',
  protect,
  vehicleIdValidation,
  vehicleController.getMaintenanceReminders
);

// Admin/Staff routes
router.get(
  '/',
  protect,
  authorize('ADMIN', 'STAFF', 'MANAGER'),
  getVehiclesQueryValidation,
  vehicleController.getAllVehicles
);

module.exports = router;
