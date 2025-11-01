import 'package:equatable/equatable.dart';
import '../../../data/models/appointment_model.dart';

/// Appointments states
abstract class AppointmentsState extends Equatable {
  const AppointmentsState();

  @override
  List<Object?> get props => [];
}

/// Initial state
class AppointmentsInitial extends AppointmentsState {
  const AppointmentsInitial();
}

/// Loading state
class AppointmentsLoading extends AppointmentsState {
  const AppointmentsLoading();
}

/// Loaded state
class AppointmentsLoaded extends AppointmentsState {
  final List<AppointmentModel> appointments;
  final String? currentStatus;
  final String? currentDate;
  final String? currentSearch;
  final int currentPage;
  final bool hasMore;

  const AppointmentsLoaded({
    required this.appointments,
    this.currentStatus,
    this.currentDate,
    this.currentSearch,
    this.currentPage = 1,
    this.hasMore = false,
  });

  @override
  List<Object?> get props => [
        appointments,
        currentStatus,
        currentDate,
        currentSearch,
        currentPage,
        hasMore,
      ];

  AppointmentsLoaded copyWith({
    List<AppointmentModel>? appointments,
    String? currentStatus,
    String? currentDate,
    String? currentSearch,
    int? currentPage,
    bool? hasMore,
  }) {
    return AppointmentsLoaded(
      appointments: appointments ?? this.appointments,
      currentStatus: currentStatus ?? this.currentStatus,
      currentDate: currentDate ?? this.currentDate,
      currentSearch: currentSearch ?? this.currentSearch,
      currentPage: currentPage ?? this.currentPage,
      hasMore: hasMore ?? this.hasMore,
    );
  }
}

/// Single appointment loaded
class AppointmentDetailLoaded extends AppointmentsState {
  final AppointmentModel appointment;

  const AppointmentDetailLoaded(this.appointment);

  @override
  List<Object?> get props => [appointment];
}

/// Appointment updating
class AppointmentUpdating extends AppointmentsState {
  const AppointmentUpdating();
}

/// Appointment updated successfully
class AppointmentUpdateSuccess extends AppointmentsState {
  final AppointmentModel appointment;
  final String message;

  const AppointmentUpdateSuccess({
    required this.appointment,
    required this.message,
  });

  @override
  List<Object?> get props => [appointment, message];
}

/// Error state
class AppointmentsError extends AppointmentsState {
  final String message;

  const AppointmentsError(this.message);

  @override
  List<Object?> get props => [message];
}

/// Operation success state (for non-critical operations)
class AppointmentOperationSuccess extends AppointmentsState {
  final String message;

  const AppointmentOperationSuccess(this.message);

  @override
  List<Object?> get props => [message];
}
