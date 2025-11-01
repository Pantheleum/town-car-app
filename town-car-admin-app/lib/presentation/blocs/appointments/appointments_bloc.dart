import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../data/repositories/appointment_admin_repository.dart';
import 'appointments_event.dart';
import 'appointments_state.dart';

/// Appointments BLoC
class AppointmentsBloc extends Bloc<AppointmentsEvent, AppointmentsState> {
  final AppointmentAdminRepository _repository;

  AppointmentsBloc(this._repository) : super(const AppointmentsInitial()) {
    on<AppointmentsLoadRequested>(_onLoadAppointments);
    on<AppointmentLoadByIdRequested>(_onLoadAppointmentById);
    on<AppointmentStatusUpdateRequested>(_onUpdateStatus);
    on<AppointmentAssignStaffRequested>(_onAssignStaff);
    on<AppointmentAddNotesRequested>(_onAddNotes);
    on<AppointmentCompleteRequested>(_onCompleteAppointment);
    on<AppointmentConfirmRequested>(_onConfirmAppointment);
    on<AppointmentStartServiceRequested>(_onStartService);
    on<AppointmentCancelRequested>(_onCancelAppointment);
    on<AppointmentsFilterByStatus>(_onFilterByStatus);
    on<AppointmentsFilterByDate>(_onFilterByDate);
    on<AppointmentsSearchRequested>(_onSearch);
    on<AppointmentsRefreshRequested>(_onRefresh);
  }

  Future<void> _onLoadAppointments(
    AppointmentsLoadRequested event,
    Emitter<AppointmentsState> emit,
  ) async {
    try {
      emit(const AppointmentsLoading());

      final appointments = await _repository.getAllAppointments(
        status: event.status,
        date: event.date,
        search: event.search,
        page: event.page,
      );

      emit(AppointmentsLoaded(
        appointments: appointments,
        currentStatus: event.status,
        currentDate: event.date,
        currentSearch: event.search,
        currentPage: event.page,
        hasMore: appointments.length >= 20,
      ));
    } catch (e) {
      emit(AppointmentsError('Failed to load appointments: ${e.toString()}'));
    }
  }

  Future<void> _onLoadAppointmentById(
    AppointmentLoadByIdRequested event,
    Emitter<AppointmentsState> emit,
  ) async {
    try {
      emit(const AppointmentsLoading());

      final appointment =
          await _repository.getAppointmentById(event.appointmentId);

      emit(AppointmentDetailLoaded(appointment));
    } catch (e) {
      emit(AppointmentsError('Failed to load appointment: ${e.toString()}'));
    }
  }

  Future<void> _onUpdateStatus(
    AppointmentStatusUpdateRequested event,
    Emitter<AppointmentsState> emit,
  ) async {
    try {
      emit(const AppointmentUpdating());

      final appointment = await _repository.updateStatus(
        id: event.appointmentId,
        status: event.status,
        notes: event.notes,
      );

      emit(AppointmentUpdateSuccess(
        appointment: appointment,
        message: 'Appointment status updated successfully',
      ));
    } catch (e) {
      emit(AppointmentsError('Failed to update status: ${e.toString()}'));
    }
  }

  Future<void> _onAssignStaff(
    AppointmentAssignStaffRequested event,
    Emitter<AppointmentsState> emit,
  ) async {
    try {
      emit(const AppointmentUpdating());

      final appointment = await _repository.assignStaff(
        appointmentId: event.appointmentId,
        staffUserId: event.staffUserId,
      );

      emit(AppointmentUpdateSuccess(
        appointment: appointment,
        message: 'Staff assigned successfully',
      ));
    } catch (e) {
      emit(AppointmentsError('Failed to assign staff: ${e.toString()}'));
    }
  }

  Future<void> _onAddNotes(
    AppointmentAddNotesRequested event,
    Emitter<AppointmentsState> emit,
  ) async {
    try {
      await _repository.addMechanicNotes(
        id: event.appointmentId,
        notes: event.notes,
      );

      emit(const AppointmentOperationSuccess('Notes added successfully'));

      // Reload the appointment details
      add(AppointmentLoadByIdRequested(event.appointmentId));
    } catch (e) {
      emit(AppointmentsError('Failed to add notes: ${e.toString()}'));
    }
  }

  Future<void> _onCompleteAppointment(
    AppointmentCompleteRequested event,
    Emitter<AppointmentsState> emit,
  ) async {
    try {
      emit(const AppointmentUpdating());

      final appointment = await _repository.completeAppointment(
        id: event.appointmentId,
        actualCost: event.actualCost,
        mileage: event.mileage,
        notes: event.notes,
      );

      emit(AppointmentUpdateSuccess(
        appointment: appointment,
        message: 'Appointment completed successfully',
      ));
    } catch (e) {
      emit(AppointmentsError('Failed to complete appointment: ${e.toString()}'));
    }
  }

  Future<void> _onConfirmAppointment(
    AppointmentConfirmRequested event,
    Emitter<AppointmentsState> emit,
  ) async {
    try {
      emit(const AppointmentUpdating());

      final appointment =
          await _repository.confirmAppointment(event.appointmentId);

      emit(AppointmentUpdateSuccess(
        appointment: appointment,
        message: 'Appointment confirmed successfully',
      ));
    } catch (e) {
      emit(AppointmentsError('Failed to confirm appointment: ${e.toString()}'));
    }
  }

  Future<void> _onStartService(
    AppointmentStartServiceRequested event,
    Emitter<AppointmentsState> emit,
  ) async {
    try {
      emit(const AppointmentUpdating());

      final appointment = await _repository.startService(event.appointmentId);

      emit(AppointmentUpdateSuccess(
        appointment: appointment,
        message: 'Service started successfully',
      ));
    } catch (e) {
      emit(AppointmentsError('Failed to start service: ${e.toString()}'));
    }
  }

  Future<void> _onCancelAppointment(
    AppointmentCancelRequested event,
    Emitter<AppointmentsState> emit,
  ) async {
    try {
      emit(const AppointmentUpdating());

      final appointment = await _repository.cancelAppointment(
        id: event.appointmentId,
        reason: event.reason,
      );

      emit(AppointmentUpdateSuccess(
        appointment: appointment,
        message: 'Appointment cancelled successfully',
      ));
    } catch (e) {
      emit(AppointmentsError('Failed to cancel appointment: ${e.toString()}'));
    }
  }

  Future<void> _onFilterByStatus(
    AppointmentsFilterByStatus event,
    Emitter<AppointmentsState> emit,
  ) async {
    final currentState = state;
    String? currentSearch;
    String? currentDate;

    if (currentState is AppointmentsLoaded) {
      currentSearch = currentState.currentSearch;
      currentDate = currentState.currentDate;
    }

    add(AppointmentsLoadRequested(
      status: event.status,
      search: currentSearch,
      date: currentDate,
    ));
  }

  Future<void> _onFilterByDate(
    AppointmentsFilterByDate event,
    Emitter<AppointmentsState> emit,
  ) async {
    final currentState = state;
    String? currentStatus;
    String? currentSearch;

    if (currentState is AppointmentsLoaded) {
      currentStatus = currentState.currentStatus;
      currentSearch = currentState.currentSearch;
    }

    final dateStr = event.date != null
        ? '${event.date!.year}-${event.date!.month.toString().padLeft(2, '0')}-${event.date!.day.toString().padLeft(2, '0')}'
        : null;

    add(AppointmentsLoadRequested(
      status: currentStatus,
      date: dateStr,
      search: currentSearch,
    ));
  }

  Future<void> _onSearch(
    AppointmentsSearchRequested event,
    Emitter<AppointmentsState> emit,
  ) async {
    final currentState = state;
    String? currentStatus;
    String? currentDate;

    if (currentState is AppointmentsLoaded) {
      currentStatus = currentState.currentStatus;
      currentDate = currentState.currentDate;
    }

    add(AppointmentsLoadRequested(
      status: currentStatus,
      date: currentDate,
      search: event.query.isNotEmpty ? event.query : null,
    ));
  }

  Future<void> _onRefresh(
    AppointmentsRefreshRequested event,
    Emitter<AppointmentsState> emit,
  ) async {
    final currentState = state;
    String? currentStatus;
    String? currentDate;
    String? currentSearch;

    if (currentState is AppointmentsLoaded) {
      currentStatus = currentState.currentStatus;
      currentDate = currentState.currentDate;
      currentSearch = currentState.currentSearch;
    }

    add(AppointmentsLoadRequested(
      status: currentStatus,
      date: currentDate,
      search: currentSearch,
    ));
  }
}
