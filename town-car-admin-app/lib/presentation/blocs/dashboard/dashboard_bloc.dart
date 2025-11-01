import 'dart:async';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../data/repositories/dashboard_repository.dart';
import 'dashboard_event.dart';
import 'dashboard_state.dart';

/// Dashboard BLoC
class DashboardBloc extends Bloc<DashboardEvent, DashboardState> {
  final DashboardRepository _dashboardRepository;
  Timer? _autoRefreshTimer;

  DashboardBloc(this._dashboardRepository) : super(const DashboardInitial()) {
    on<LoadDashboardMetrics>(_onLoadDashboardMetrics);
    on<RefreshDashboard>(_onRefreshDashboard);
    on<LoadTodayAppointments>(_onLoadTodayAppointments);
    on<AutoRefreshDashboard>(_onAutoRefreshDashboard);

    // Start auto-refresh timer (every 5 minutes)
    _startAutoRefresh();
  }

  /// Load dashboard metrics
  Future<void> _onLoadDashboardMetrics(
    LoadDashboardMetrics event,
    Emitter<DashboardState> emit,
  ) async {
    emit(const DashboardLoading());

    try {
      final metrics = await _dashboardRepository.getMetrics();
      final todayAppointments =
          await _dashboardRepository.getTodayAppointments();

      emit(DashboardLoaded(
        metrics: metrics,
        todayAppointments: todayAppointments,
        lastRefreshed: DateTime.now(),
      ));
    } catch (e) {
      emit(DashboardError(e.toString()));
    }
  }

  /// Refresh dashboard
  Future<void> _onRefreshDashboard(
    RefreshDashboard event,
    Emitter<DashboardState> emit,
  ) async {
    // Show refreshing state with current data
    if (state is DashboardLoaded) {
      final currentState = state as DashboardLoaded;
      emit(DashboardRefreshing(
        metrics: currentState.metrics,
        todayAppointments: currentState.todayAppointments,
      ));
    }

    try {
      final metrics = await _dashboardRepository.getMetrics();
      final todayAppointments =
          await _dashboardRepository.getTodayAppointments();

      emit(DashboardLoaded(
        metrics: metrics,
        todayAppointments: todayAppointments,
        lastRefreshed: DateTime.now(),
      ));
    } catch (e) {
      // Keep current state on error
      if (state is DashboardRefreshing) {
        final currentState = state as DashboardRefreshing;
        emit(DashboardLoaded(
          metrics: currentState.metrics,
          todayAppointments: currentState.todayAppointments,
          lastRefreshed: DateTime.now(),
        ));
      } else {
        emit(DashboardError(e.toString()));
      }
    }
  }

  /// Load today's appointments
  Future<void> _onLoadTodayAppointments(
    LoadTodayAppointments event,
    Emitter<DashboardState> emit,
  ) async {
    if (state is DashboardLoaded) {
      try {
        final todayAppointments =
            await _dashboardRepository.getTodayAppointments();

        final currentState = state as DashboardLoaded;
        emit(currentState.copyWith(
          todayAppointments: todayAppointments,
          lastRefreshed: DateTime.now(),
        ));
      } catch (e) {
        // Keep current state on error
      }
    }
  }

  /// Auto refresh dashboard
  Future<void> _onAutoRefreshDashboard(
    AutoRefreshDashboard event,
    Emitter<DashboardState> emit,
  ) async {
    if (state is DashboardLoaded) {
      try {
        final metrics = await _dashboardRepository.getMetrics();
        final todayAppointments =
            await _dashboardRepository.getTodayAppointments();

        emit(DashboardLoaded(
          metrics: metrics,
          todayAppointments: todayAppointments,
          lastRefreshed: DateTime.now(),
        ));
      } catch (e) {
        // Silently fail auto-refresh
      }
    }
  }

  /// Start auto-refresh timer
  void _startAutoRefresh() {
    _autoRefreshTimer = Timer.periodic(
      const Duration(minutes: 5),
      (timer) {
        add(const AutoRefreshDashboard());
      },
    );
  }

  @override
  Future<void> close() {
    _autoRefreshTimer?.cancel();
    return super.close();
  }
}
