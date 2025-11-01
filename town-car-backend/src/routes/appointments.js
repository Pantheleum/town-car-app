const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validate, validateQuery } = require('../middleware/validate');
const appointmentController = require('../controllers/appointmentController');
const {
  createAppointmentSchema,
  updateAppointmentSchema,
  cancelAppointmentSchema,
  updateStatusSchema,
  assignStaffSchema,
  mechanicNotesSchema,
  completeAppointmentSchema,
  checkAvailabilitySchema,
} = require('../validators/appointmentValidator');

/**
 * Appointment Management Routes
 * Base route: /api/v1/appointments
 */

// ====================================
// CUSTOMER ROUTES
// ====================================

/**
 * @route   GET /api/v1/appointments/my-appointments
 * @desc    Get current user's appointments with filters
 * @query   ?page=1&limit=10&status=PENDING&startDate=2025-10-30&endDate=2025-11-30
 * @access  Private (Customer)
 */
router.get('/my-appointments', protect, appointmentController.getMyAppointments);

/**
 * @route   GET /api/v1/appointments/available-slots
 * @desc    Check available time slots for booking
 * @query   ?date=2025-10-30&duration=60
 * @access  Private
 *
 * Example curl:
 * curl -X GET "http://localhost:5000/api/v1/appointments/available-slots?date=2025-10-30T00:00:00.000Z&duration=60" \
 *   -H "Authorization: Bearer YOUR_JWT_TOKEN"
 */
router.get('/available-slots', protect, appointmentController.checkAvailability);

/**
 * @route   POST /api/v1/appointments
 * @desc    Create new appointment
 * @body    { vehicleId, serviceIds[], scheduledAt, notes, reminderPreference }
 * @access  Private (Customer)
 *
 * Example curl:
 * curl -X POST http://localhost:5000/api/v1/appointments \
 *   -H "Content-Type: application/json" \
 *   -H "Authorization: Bearer YOUR_JWT_TOKEN" \
 *   -d '{
 *     "vehicleId": "uuid-here",
 *     "serviceIds": ["service-uuid-1", "service-uuid-2"],
 *     "scheduledAt": "2025-10-30T10:00:00.000Z",
 *     "notes": "Please check brakes carefully",
 *     "reminderPreference": "PUSH"
 *   }'
 */
router.post('/', protect, validate(createAppointmentSchema), appointmentController.createAppointment);

/**
 * @route   PUT /api/v1/appointments/:id
 * @desc    Update appointment (reschedule or update notes)
 * @body    { scheduledAt, notes }
 * @access  Private (Customer - owner only)
 *
 * Example curl:
 * curl -X PUT http://localhost:5000/api/v1/appointments/APPOINTMENT_ID \
 *   -H "Content-Type: application/json" \
 *   -H "Authorization: Bearer YOUR_JWT_TOKEN" \
 *   -d '{
 *     "scheduledAt": "2025-10-31T14:00:00.000Z",
 *     "notes": "Updated notes"
 *   }'
 */
router.put('/:id', protect, authorize('CUSTOMER'), validate(updateAppointmentSchema), appointmentController.updateAppointment);

/**
 * @route   PUT /api/v1/appointments/:id/cancel
 * @desc    Cancel appointment
 * @body    { reason }
 * @access  Private (Customer or Staff)
 *
 * Example curl:
 * curl -X PUT http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/cancel \
 *   -H "Content-Type: application/json" \
 *   -H "Authorization: Bearer YOUR_JWT_TOKEN" \
 *   -d '{
 *     "reason": "Schedule conflict"
 *   }'
 */
router.put('/:id/cancel', protect, validate(cancelAppointmentSchema), appointmentController.cancelAppointment);

/**
 * @route   GET /api/v1/appointments/:id
 * @desc    Get appointment details by ID
 * @access  Private (Owner or Staff)
 *
 * Example curl:
 * curl -X GET http://localhost:5000/api/v1/appointments/APPOINTMENT_ID \
 *   -H "Authorization: Bearer YOUR_JWT_TOKEN"
 */
router.get('/:id', protect, appointmentController.getAppointmentById);

// ====================================
// STAFF ROUTES
// ====================================

/**
 * @route   GET /api/v1/appointments
 * @desc    Get all appointments (Staff/Admin/Manager)
 * @query   ?page=1&limit=10&status=PENDING&staffId=uuid&customerId=uuid&startDate=2025-10-30&search=APPT-20251030
 * @access  Private (Staff/Admin/Manager)
 *
 * Example curl:
 * curl -X GET "http://localhost:5000/api/v1/appointments?page=1&limit=10&status=PENDING" \
 *   -H "Authorization: Bearer STAFF_JWT_TOKEN"
 */
router.get('/', protect, authorize('STAFF', 'ADMIN', 'MANAGER'), appointmentController.getAllAppointments);

/**
 * @route   PUT /api/v1/appointments/:id/status
 * @desc    Update appointment status
 * @body    { status, notes }
 * @access  Private (Staff/Admin/Manager)
 *
 * Example curl:
 * curl -X PUT http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/status \
 *   -H "Content-Type: application/json" \
 *   -H "Authorization: Bearer STAFF_JWT_TOKEN" \
 *   -d '{
 *     "status": "CONFIRMED",
 *     "notes": "Confirmed with customer"
 *   }'
 */
router.put('/:id/status', protect, authorize('STAFF', 'ADMIN', 'MANAGER'), validate(updateStatusSchema), appointmentController.updateStatus);

/**
 * @route   PUT /api/v1/appointments/:id/assign-staff
 * @desc    Assign staff to appointment
 * @body    { staffUserId }
 * @access  Private (Admin/Manager)
 *
 * Example curl:
 * curl -X PUT http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/assign-staff \
 *   -H "Content-Type: application/json" \
 *   -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
 *   -d '{
 *     "staffUserId": "staff-user-uuid"
 *   }'
 */
router.put('/:id/assign-staff', protect, authorize('ADMIN', 'MANAGER'), validate(assignStaffSchema), appointmentController.assignStaff);

/**
 * @route   POST /api/v1/appointments/:id/notes
 * @desc    Add mechanic/internal notes to appointment
 * @body    { notes }
 * @access  Private (Staff/Admin/Manager)
 *
 * Example curl:
 * curl -X POST http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/notes \
 *   -H "Content-Type: application/json" \
 *   -H "Authorization: Bearer STAFF_JWT_TOKEN" \
 *   -d '{
 *     "notes": "Found additional issues with brake pads, needs replacement"
 *   }'
 */
router.post('/:id/notes', protect, authorize('STAFF', 'ADMIN', 'MANAGER'), validate(mechanicNotesSchema), appointmentController.addMechanicNotes);

/**
 * @route   POST /api/v1/appointments/:id/complete
 * @desc    Complete appointment and create service history
 * @body    { actualCost, notes, mileage }
 * @access  Private (Staff/Admin/Manager)
 *
 * Example curl:
 * curl -X POST http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/complete \
 *   -H "Content-Type: application/json" \
 *   -H "Authorization: Bearer STAFF_JWT_TOKEN" \
 *   -d '{
 *     "actualCost": 150.00,
 *     "notes": "All services completed successfully",
 *     "mileage": 45000
 *   }'
 */
router.post('/:id/complete', protect, authorize('STAFF', 'ADMIN', 'MANAGER'), validate(completeAppointmentSchema), appointmentController.completeAppointment);

/**
 * @route   GET /api/v1/appointments/date/:date
 * @desc    Get appointments by specific date (calendar view)
 * @params  date - ISO date string (2025-10-30)
 * @access  Private (Staff/Admin/Manager)
 *
 * Example curl:
 * curl -X GET http://localhost:5000/api/v1/appointments/date/2025-10-30 \
 *   -H "Authorization: Bearer STAFF_JWT_TOKEN"
 */
router.get('/date/:date', protect, authorize('STAFF', 'ADMIN', 'MANAGER'), appointmentController.getAppointmentsByDate);

module.exports = router;
