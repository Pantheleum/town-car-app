const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const {
  createServiceValidation,
  updateServiceValidation,
  serviceIdValidation,
  categoryValidation,
  getServicesQueryValidation,
  searchQueryValidation,
  createPackageValidation,
  updatePackageValidation,
  packageIdValidation,
  getPackagesQueryValidation,
} = require('../validators/serviceValidator');

/**
 * Service Catalog Routes
 */

// Public routes - Services
router.get('/popular', optionalAuth, serviceController.getPopularServices);

router.get('/search', searchQueryValidation, serviceController.searchServices);

router.get('/categories', optionalAuth, serviceController.getServiceCategories);

router.get('/category/:category', categoryValidation, serviceController.getServicesByCategory);

router.get('/', getServicesQueryValidation, serviceController.getAllServices);

router.get('/:id', serviceIdValidation, serviceController.getServiceById);

// Admin routes - Services
router.post(
  '/',
  protect,
  authorize('ADMIN', 'MANAGER'),
  createServiceValidation,
  serviceController.createService
);

router.put(
  '/:id',
  protect,
  authorize('ADMIN', 'MANAGER'),
  updateServiceValidation,
  serviceController.updateService
);

router.delete(
  '/:id',
  protect,
  authorize('ADMIN', 'MANAGER'),
  serviceIdValidation,
  serviceController.deleteService
);

// Public routes - Service Packages
router.get('/packages', getPackagesQueryValidation, serviceController.getServicePackages);

router.get('/packages/:id', packageIdValidation, serviceController.getServicePackageById);

// Admin routes - Service Packages
router.post(
  '/packages',
  protect,
  authorize('ADMIN', 'MANAGER'),
  createPackageValidation,
  serviceController.createServicePackage
);

router.put(
  '/packages/:id',
  protect,
  authorize('ADMIN', 'MANAGER'),
  updatePackageValidation,
  serviceController.updateServicePackage
);

router.delete(
  '/packages/:id',
  protect,
  authorize('ADMIN', 'MANAGER'),
  packageIdValidation,
  serviceController.deleteServicePackage
);

module.exports = router;
