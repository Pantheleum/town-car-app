import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../data/repositories/appointment_repository.dart';
import '../../../core/errors/error_handler.dart';
import 'appointment_event.dart';
import 'appointment_state.dart';

/// BLoC for managing appointment-related logic
class AppointmentBloc extends Bloc<AppointmentEvent, AppointmentState> {
  final AppointmentRepository _repository;

  AppointmentBloc({required AppointmentRepository repository})
      : _repository = repository,
        super(const AppointmentInitial()) {
    on<LoadAppointments>(_onLoadAppointments);
    on<LoadAppointmentById>(_onLoadAppointmentById);
    on<CheckAvailability>(_onCheckAvailability);
    on<CreateAppointment>(_onCreateAppointment);
    on<UpdateAppointment>(_onUpdateAppointment);
    on<CancelAppointment>(_onCancelAppointment);
    on<ConfirmAppointment>(_onConfirmAppointment);
    on<RefreshAppointments>(_onRefreshAppointments);
    on<LoadUpcomingAppointments>(_onLoadUpcomingAppointments);
    on<LoadAppointmentHistory>(_onLoadAppointmentHistory);
    on<ResetAppointmentState>(_onResetAppointmentState);
  }

  /// Load appointments with optional status filter
  Future<void> _onLoadAppointments(
    LoadAppointments event,
    Emitter<AppointmentState> emit,
  ) async {
    emit(const AppointmentLoading());
    try {
      final appointments = await _repository.getMyAppointments(
        status: event.status,
        page: event.page,
      );

      emit(AppointmentsLoaded(
        appointments: appointments,
        hasMore: appointments.length >= 20,
        currentPage: event.page,
      ));
    } catch (e) {
      emit(AppointmentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  /// Load a specific appointment by ID
  Future<void> _onLoadAppointmentById(
    LoadAppointmentById event,
    Emitter<AppointmentState> emit,
  ) async {
    emit(const AppointmentLoading());
    try {
      final appointment = await _repository.getAppointmentById(event.id);
      emit(AppointmentDetailsLoaded(appointment));
    } catch (e) {
      emit(AppointmentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  /// Check availability for a specific date
  Future<void> _onCheckAvailability(
    CheckAvailability event,
    Emitter<AppointmentState> emit,
  ) async {
    emit(const AppointmentLoading());
    try {
      final slots = await _repository.checkAvailability(
        date: event.date,
        duration: event.duration,
      );

      emit(AvailabilityLoaded(
        slots: slots,
        date: event.date,
      ));
    } catch (e) {
      emit(AppointmentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  /// Create a new appointment
  Future<void> _onCreateAppointment(
    CreateAppointment event,
    Emitter<AppointmentState> emit,
  ) async {
    emit(const AppointmentActionInProgress('Creating appointment...'));
    try {
      final appointment = await _repository.createAppointment(
        vehicleId: event.vehicleId,
        serviceIds: event.serviceIds,
        scheduledAt: event.scheduledAt,
        notes: event.notes,
      );

      emit(AppointmentCreated(appointment));
    } catch (e) {
      emit(AppointmentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  /// Update an existing appointment
  Future<void> _onUpdateAppointment(
    UpdateAppointment event,
    Emitter<AppointmentState> emit,
  ) async {
    emit(const AppointmentActionInProgress('Updating appointment...'));
    try {
      final appointment = await _repository.updateAppointment(
        id: event.id,
        scheduledAt: event.scheduledAt,
        notes: event.notes,
      );

      emit(AppointmentUpdated(appointment));
    } catch (e) {
      emit(AppointmentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  /// Cancel an appointment
  Future<void> _onCancelAppointment(
    CancelAppointment event,
    Emitter<AppointmentState> emit,
  ) async {
    emit(const AppointmentActionInProgress('Cancelling appointment...'));
    try {
      await _repository.cancelAppointment(event.id, event.reason);
      emit(AppointmentCancelled(event.id));
    } catch (e) {
      emit(AppointmentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  /// Confirm an appointment
  Future<void> _onConfirmAppointment(
    ConfirmAppointment event,
    Emitter<AppointmentState> emit,
  ) async {
    emit(const AppointmentActionInProgress('Confirming appointment...'));
    try {
      final appointment = await _repository.confirmAppointment(event.id);
      emit(AppointmentConfirmed(appointment));
    } catch (e) {
      emit(AppointmentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  /// Refresh appointments list
  Future<void> _onRefreshAppointments(
    RefreshAppointments event,
    Emitter<AppointmentState> emit,
  ) async {
    try {
      final appointments = await _repository.getMyAppointments(page: 1);

      emit(AppointmentsLoaded(
        appointments: appointments,
        hasMore: appointments.length >= 20,
        currentPage: 1,
      ));
    } catch (e) {
      emit(AppointmentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  /// Load upcoming appointments
  Future<void> _onLoadUpcomingAppointments(
    LoadUpcomingAppointments event,
    Emitter<AppointmentState> emit,
  ) async {
    emit(const AppointmentLoading());
    try {
      final appointments = await _repository.getUpcomingAppointments();
      emit(UpcomingAppointmentsLoaded(appointments));
    } catch (e) {
      emit(AppointmentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  /// Load appointment history
  Future<void> _onLoadAppointmentHistory(
    LoadAppointmentHistory event,
    Emitter<AppointmentState> emit,
  ) async {
    emit(const AppointmentLoading());
    try {
      final appointments = await _repository.getAppointmentHistory(
        page: event.page,
      );

      emit(AppointmentHistoryLoaded(
        appointments: appointments,
        hasMore: appointments.length >= 20,
        currentPage: event.page,
      ));
    } catch (e) {
      emit(AppointmentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  /// Reset appointment state to initial
  Future<void> _onResetAppointmentState(
    ResetAppointmentState event,
    Emitter<AppointmentState> emit,
  ) async {
    emit(const AppointmentInitial());
  }
}
