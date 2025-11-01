import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../data/repositories/staff_repository.dart';
import 'staff_event.dart';
import 'staff_state.dart';

/// Staff BLoC
class StaffBloc extends Bloc<StaffEvent, StaffState> {
  final StaffRepository _repository;

  StaffBloc(this._repository) : super(const StaffInitial()) {
    on<StaffLoadRequested>(_onLoadStaff);
    on<StaffLoadByIdRequested>(_onLoadStaffById);
    on<StaffStatusUpdateRequested>(_onUpdateStaffStatus);
    on<StaffRefreshRequested>(_onRefreshStaff);
  }

  Future<void> _onLoadStaff(
    StaffLoadRequested event,
    Emitter<StaffState> emit,
  ) async {
    try {
      emit(const StaffLoading());

      final staff = await _repository.getAllStaff(
        search: event.search,
        page: event.page,
      );

      emit(StaffLoaded(
        staff: staff,
        currentSearch: event.search,
        currentPage: event.page,
        hasMore: staff.length >= 50,
      ));
    } catch (e) {
      emit(StaffError('Failed to load staff: ${e.toString()}'));
    }
  }

  Future<void> _onLoadStaffById(
    StaffLoadByIdRequested event,
    Emitter<StaffState> emit,
  ) async {
    try {
      emit(const StaffLoading());

      final staff = await _repository.getStaffById(event.staffId);

      emit(StaffDetailsLoaded(staff));
    } catch (e) {
      emit(StaffError('Failed to load staff member: ${e.toString()}'));
    }
  }

  Future<void> _onUpdateStaffStatus(
    StaffStatusUpdateRequested event,
    Emitter<StaffState> emit,
  ) async {
    try {
      await _repository.updateStaffStatus(
        id: event.staffId,
        status: event.status,
        reason: event.reason,
      );

      emit(const StaffOperationSuccess('Staff status updated successfully'));

      // Reload staff details
      add(StaffLoadByIdRequested(event.staffId));
    } catch (e) {
      emit(StaffError('Failed to update staff status: ${e.toString()}'));
    }
  }

  Future<void> _onRefreshStaff(
    StaffRefreshRequested event,
    Emitter<StaffState> emit,
  ) async {
    final currentState = state;
    String? currentSearch;
    int currentPage = 1;

    if (currentState is StaffLoaded) {
      currentSearch = currentState.currentSearch;
      currentPage = currentState.currentPage;
    }

    add(StaffLoadRequested(
      search: currentSearch,
      page: currentPage,
    ));
  }
}
