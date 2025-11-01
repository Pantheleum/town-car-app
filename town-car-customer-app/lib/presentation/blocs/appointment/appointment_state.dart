import 'package:equatable/equatable.dart';
import '../../../data/models/appointment_model.dart';
import '../../../data/models/time_slot.dart';

/// Base class for all appointment states
abstract class AppointmentState extends Equatable {
  const AppointmentState();

  @override
  List<Object?> get props => [];
}

/// Initial state before any action
class AppointmentInitial extends AppointmentState {
  const AppointmentInitial();
}

/// Loading state while fetching data
class AppointmentLoading extends AppointmentState {
  const AppointmentLoading();
}

/// State when appointments are successfully loaded
class AppointmentsLoaded extends AppointmentState {
  final List<AppointmentModel> appointments;
  final bool hasMore;
  final int currentPage;

  const AppointmentsLoaded({
    required this.appointments,
    this.hasMore = false,
    this.currentPage = 1,
  });

  @override
  List<Object?> get props => [appointments, hasMore, currentPage];
}

/// State when a single appointment is loaded
class AppointmentDetailsLoaded extends AppointmentState {
  final AppointmentModel appointment;

  const AppointmentDetailsLoaded(this.appointment);

  @override
  List<Object?> get props => [appointment];
}

/// State when availability slots are loaded
class AvailabilityLoaded extends AppointmentState {
  final List<TimeSlot> slots;
  final DateTime date;

  const AvailabilityLoaded({
    required this.slots,
    required this.date,
  });

  @override
  List<Object?> get props => [slots, date];
}

/// State when an appointment is successfully created
class AppointmentCreated extends AppointmentState {
  final AppointmentModel appointment;

  const AppointmentCreated(this.appointment);

  @override
  List<Object?> get props => [appointment];
}

/// State when an appointment is successfully updated
class AppointmentUpdated extends AppointmentState {
  final AppointmentModel appointment;

  const AppointmentUpdated(this.appointment);

  @override
  List<Object?> get props => [appointment];
}

/// State when an appointment is successfully cancelled
class AppointmentCancelled extends AppointmentState {
  final String appointmentId;

  const AppointmentCancelled(this.appointmentId);

  @override
  List<Object?> get props => [appointmentId];
}

/// State when an appointment is successfully confirmed
class AppointmentConfirmed extends AppointmentState {
  final AppointmentModel appointment;

  const AppointmentConfirmed(this.appointment);

  @override
  List<Object?> get props => [appointment];
}

/// State when upcoming appointments are loaded
class UpcomingAppointmentsLoaded extends AppointmentState {
  final List<AppointmentModel> appointments;

  const UpcomingAppointmentsLoaded(this.appointments);

  @override
  List<Object?> get props => [appointments];
}

/// State when appointment history is loaded
class AppointmentHistoryLoaded extends AppointmentState {
  final List<AppointmentModel> appointments;
  final bool hasMore;
  final int currentPage;

  const AppointmentHistoryLoaded({
    required this.appointments,
    this.hasMore = false,
    this.currentPage = 1,
  });

  @override
  List<Object?> get props => [appointments, hasMore, currentPage];
}

/// Error state when something goes wrong
class AppointmentError extends AppointmentState {
  final String message;

  const AppointmentError(this.message);

  @override
  List<Object?> get props => [message];
}

/// State while performing an action (creating, updating, cancelling)
class AppointmentActionInProgress extends AppointmentState {
  final String action;

  const AppointmentActionInProgress(this.action);

  @override
  List<Object?> get props => [action];
}
