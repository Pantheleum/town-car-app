import 'package:equatable/equatable.dart';

/// Base class for all appointment events
abstract class AppointmentEvent extends Equatable {
  const AppointmentEvent();

  @override
  List<Object?> get props => [];
}

/// Event to load appointments with optional filters
class LoadAppointments extends AppointmentEvent {
  final String? status;
  final int page;

  const LoadAppointments({this.status, this.page = 1});

  @override
  List<Object?> get props => [status, page];
}

/// Event to load a specific appointment by ID
class LoadAppointmentById extends AppointmentEvent {
  final String id;

  const LoadAppointmentById(this.id);

  @override
  List<Object?> get props => [id];
}

/// Event to check availability for a specific date
class CheckAvailability extends AppointmentEvent {
  final DateTime date;
  final int duration;

  const CheckAvailability({
    required this.date,
    this.duration = 60,
  });

  @override
  List<Object?> get props => [date, duration];
}

/// Event to create a new appointment
class CreateAppointment extends AppointmentEvent {
  final String vehicleId;
  final List<String> serviceIds;
  final DateTime scheduledAt;
  final String? notes;

  const CreateAppointment({
    required this.vehicleId,
    required this.serviceIds,
    required this.scheduledAt,
    this.notes,
  });

  @override
  List<Object?> get props => [vehicleId, serviceIds, scheduledAt, notes];
}

/// Event to update an existing appointment
class UpdateAppointment extends AppointmentEvent {
  final String id;
  final DateTime? scheduledAt;
  final String? notes;

  const UpdateAppointment({
    required this.id,
    this.scheduledAt,
    this.notes,
  });

  @override
  List<Object?> get props => [id, scheduledAt, notes];
}

/// Event to cancel an appointment
class CancelAppointment extends AppointmentEvent {
  final String id;
  final String reason;

  const CancelAppointment({
    required this.id,
    required this.reason,
  });

  @override
  List<Object?> get props => [id, reason];
}

/// Event to confirm an appointment
class ConfirmAppointment extends AppointmentEvent {
  final String id;

  const ConfirmAppointment(this.id);

  @override
  List<Object?> get props => [id];
}

/// Event to refresh appointments list
class RefreshAppointments extends AppointmentEvent {
  const RefreshAppointments();
}

/// Event to load upcoming appointments
class LoadUpcomingAppointments extends AppointmentEvent {
  const LoadUpcomingAppointments();
}

/// Event to load appointment history
class LoadAppointmentHistory extends AppointmentEvent {
  final int page;

  const LoadAppointmentHistory({this.page = 1});

  @override
  List<Object?> get props => [page];
}

/// Event to reset appointment state
class ResetAppointmentState extends AppointmentEvent {
  const ResetAppointmentState();
}
