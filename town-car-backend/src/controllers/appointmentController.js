const appointmentService = require('../services/appointments/appointmentService');
const ApiResponse = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Get current user's appointments
 * @route   GET /api/v1/appointments/my-appointments
 * @access  Private (Customer)
 */
exports.getMyAppointments = asyncHandler(async (req, res) => {
  const { page, limit, status, startDate, endDate } = req.query;

  const filters = {};
  if (status) filters.status = status;
  if (startDate) filters.startDate = startDate;
  if (endDate) filters.endDate = endDate;

  const result = await appointmentService.getMyAppointments(
    req.user.id,
    filters,
    parseInt(page) || 1,
    parseInt(limit) || 10
  );

  return ApiResponse.paginated(
    res,
    result.data,
    result.pagination,
    'Your appointments retrieved successfully'
  );
});

/**
 * @desc    Get all appointments (Staff/Admin)
 * @route   GET /api/v1/appointments
 * @access  Private (Staff/Admin/Manager)
 */
exports.getAllAppointments = asyncHandler(async (req, res) => {
  const { page, limit, status, staffId, customerId, startDate, endDate, search } = req.query;

  const filters = {};
  if (status) filters.status = status;
  if (staffId) filters.staffId = staffId;
  if (customerId) filters.customerId = customerId;
  if (startDate) filters.startDate = startDate;
  if (endDate) filters.endDate = endDate;
  if (search) filters.search = search;

  const result = await appointmentService.getAllAppointments(
    filters,
    parseInt(page) || 1,
    parseInt(limit) || 10
  );

  return ApiResponse.paginated(
    res,
    result.data,
    result.pagination,
    'Appointments retrieved successfully'
  );
});

/**
 * @desc    Get appointment by ID
 * @route   GET /api/v1/appointments/:id
 * @access  Private
 */
exports.getAppointmentById = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.getAppointmentById(
    req.params.id,
    req.user.id,
    req.user.role
  );

  return ApiResponse.success(res, { appointment }, 'Appointment retrieved successfully');
});

/**
 * @desc    Check available time slots
 * @route   GET /api/v1/appointments/available-slots
 * @access  Private
 */
exports.checkAvailability = asyncHandler(async (req, res) => {
  const { date, duration } = req.query;

  if (!date) {
    return ApiResponse.error(res, 'Date is required', 400);
  }

  const availableSlots = await appointmentService.checkAvailability(
    date,
    parseInt(duration) || 60
  );

  return ApiResponse.success(
    res,
    {
      date,
      businessHours: { start: '09:00', end: '18:00' },
      availableSlots,
      totalSlots: availableSlots.length,
    },
    'Available time slots retrieved successfully'
  );
});

/**
 * @desc    Create new appointment
 * @route   POST /api/v1/appointments
 * @access  Private (Customer)
 */
exports.createAppointment = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.createAppointment(req.user.id, req.body);

  return ApiResponse.created(
    res,
    { appointment },
    'Appointment created successfully. You will receive a confirmation shortly.'
  );
});

/**
 * @desc    Update appointment (reschedule)
 * @route   PUT /api/v1/appointments/:id
 * @access  Private (Customer)
 */
exports.updateAppointment = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.updateAppointment(
    req.params.id,
    req.user.id,
    req.body
  );

  return ApiResponse.success(res, { appointment }, 'Appointment updated successfully');
});

/**
 * @desc    Cancel appointment
 * @route   PUT /api/v1/appointments/:id/cancel
 * @access  Private
 */
exports.cancelAppointment = asyncHandler(async (req, res) => {
  const { reason } = req.body;

  const appointment = await appointmentService.cancelAppointment(
    req.params.id,
    req.user.id,
    req.user.role,
    reason
  );

  return ApiResponse.success(
    res,
    { appointment },
    'Appointment cancelled successfully. If you made a payment, a refund will be processed.'
  );
});

/**
 * @desc    Update appointment status (Staff)
 * @route   PUT /api/v1/appointments/:id/status
 * @access  Private (Staff/Admin/Manager)
 */
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status, notes } = req.body;

  const appointment = await appointmentService.updateStatus(
    req.params.id,
    req.user.id,
    status,
    notes
  );

  return ApiResponse.success(res, { appointment }, `Appointment status updated to ${status}`);
});

/**
 * @desc    Assign staff to appointment
 * @route   PUT /api/v1/appointments/:id/assign-staff
 * @access  Private (Admin/Manager)
 */
exports.assignStaff = asyncHandler(async (req, res) => {
  const { staffUserId } = req.body;

  if (!staffUserId) {
    return ApiResponse.error(res, 'Staff user ID is required', 400);
  }

  const appointment = await appointmentService.assignStaff(req.params.id, staffUserId);

  return ApiResponse.success(res, { appointment }, 'Staff assigned successfully');
});

/**
 * @desc    Add mechanic notes to appointment
 * @route   POST /api/v1/appointments/:id/notes
 * @access  Private (Staff/Admin/Manager)
 */
exports.addMechanicNotes = asyncHandler(async (req, res) => {
  const { notes } = req.body;

  if (!notes) {
    return ApiResponse.error(res, 'Notes are required', 400);
  }

  const appointment = await appointmentService.addMechanicNotes(
    req.params.id,
    req.user.id,
    notes
  );

  return ApiResponse.success(res, { appointment }, 'Notes added successfully');
});

/**
 * @desc    Complete appointment
 * @route   POST /api/v1/appointments/:id/complete
 * @access  Private (Staff/Admin/Manager)
 */
exports.completeAppointment = asyncHandler(async (req, res) => {
  const { actualCost, notes, mileage } = req.body;

  const completionData = {
    actualCost: actualCost ? parseFloat(actualCost) : undefined,
    notes,
    mileage: mileage ? parseInt(mileage) : undefined,
  };

  const appointment = await appointmentService.completeAppointment(
    req.params.id,
    req.user.id,
    completionData
  );

  return ApiResponse.success(
    res,
    { appointment },
    'Appointment completed successfully. Service history has been updated.'
  );
});

/**
 * @desc    Get appointments by date (calendar view)
 * @route   GET /api/v1/appointments/date/:date
 * @access  Private (Staff/Admin/Manager)
 */
exports.getAppointmentsByDate = asyncHandler(async (req, res) => {
  const { date } = req.params;

  if (!date) {
    return ApiResponse.error(res, 'Date is required', 400);
  }

  const appointments = await appointmentService.getAppointmentsByDate(date);

  return ApiResponse.success(
    res,
    {
      date,
      appointments,
      count: appointments.length,
    },
    'Appointments retrieved successfully'
  );
});
