import 'package:equatable/equatable.dart';

/// Appointments events
abstract class AppointmentsEvent extends Equatable {
  const AppointmentsEvent();

  @override
  List<Object?> get props => [];
}

/// Load all appointments
class AppointmentsLoadRequested extends AppointmentsEvent {
  final String? status;
  final String? date;
  final String? search;
  final int page;

  const AppointmentsLoadRequested({
    this.status,
    this.date,
    this.search,
    this.page = 1,
  });

  @override
  List<Object?> get props => [status, date, search, page];
}

/// Load appointment by ID
class AppointmentLoadByIdRequested extends AppointmentsEvent {
  final String appointmentId;

  const AppointmentLoadByIdRequested(this.appointmentId);

  @override
  List<Object?> get props => [appointmentId];
}

/// Update appointment status
class AppointmentStatusUpdateRequested extends AppointmentsEvent {
  final String appointmentId;
  final String status;
  final String? notes;

  const AppointmentStatusUpdateRequested({
    required this.appointmentId,
    required this.status,
    this.notes,
  });

  @override
  List<Object?> get props => [appointmentId, status, notes];
}

/// Assign staff to appointment
class AppointmentAssignStaffRequested extends AppointmentsEvent {
  final String appointmentId;
  final String staffUserId;

  const AppointmentAssignStaffRequested({
    required this.appointmentId,
    required this.staffUserId,
  });

  @override
  List<Object?> get props => [appointmentId, staffUserId];
}

/// Add mechanic notes
class AppointmentAddNotesRequested extends AppointmentsEvent {
  final String appointmentId;
  final String notes;

  const AppointmentAddNotesRequested({
    required this.appointmentId,
    required this.notes,
  });

  @override
  List<Object?> get props => [appointmentId, notes];
}

/// Complete appointment
class AppointmentCompleteRequested extends AppointmentsEvent {
  final String appointmentId;
  final double actualCost;
  final int mileage;
  final String? notes;

  const AppointmentCompleteRequested({
    required this.appointmentId,
    required this.actualCost,
    required this.mileage,
    this.notes,
  });

  @override
  List<Object?> get props => [appointmentId, actualCost, mileage, notes];
}

/// Confirm appointment
class AppointmentConfirmRequested extends AppointmentsEvent {
  final String appointmentId;

  const AppointmentConfirmRequested(this.appointmentId);

  @override
  List<Object?> get props => [appointmentId];
}

/// Start service
class AppointmentStartServiceRequested extends AppointmentsEvent {
  final String appointmentId;

  const AppointmentStartServiceRequested(this.appointmentId);

  @override
  List<Object?> get props => [appointmentId];
}

/// Cancel appointment
class AppointmentCancelRequested extends AppointmentsEvent {
  final String appointmentId;
  final String? reason;

  const AppointmentCancelRequested({
    required this.appointmentId,
    this.reason,
  });

  @override
  List<Object?> get props => [appointmentId, reason];
}

/// Filter by status
class AppointmentsFilterByStatus extends AppointmentsEvent {
  final String? status;

  const AppointmentsFilterByStatus(this.status);

  @override
  List<Object?> get props => [status];
}

/// Filter by date
class AppointmentsFilterByDate extends AppointmentsEvent {
  final DateTime? date;

  const AppointmentsFilterByDate(this.date);

  @override
  List<Object?> get props => [date];
}

/// Search appointments
class AppointmentsSearchRequested extends AppointmentsEvent {
  final String query;

  const AppointmentsSearchRequested(this.query);

  @override
  List<Object?> get props => [query];
}

/// Refresh appointments
class AppointmentsRefreshRequested extends AppointmentsEvent {
  const AppointmentsRefreshRequested();
}
