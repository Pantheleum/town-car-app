import 'package:equatable/equatable.dart';

/// Dashboard events
abstract class DashboardEvent extends Equatable {
  const DashboardEvent();

  @override
  List<Object?> get props => [];
}

/// Load dashboard metrics
class LoadDashboardMetrics extends DashboardEvent {
  const LoadDashboardMetrics();
}

/// Refresh dashboard
class RefreshDashboard extends DashboardEvent {
  const RefreshDashboard();
}

/// Load today's appointments
class LoadTodayAppointments extends DashboardEvent {
  const LoadTodayAppointments();
}

/// Auto refresh triggered
class AutoRefreshDashboard extends DashboardEvent {
  const AutoRefreshDashboard();
}
