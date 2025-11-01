import 'package:equatable/equatable.dart';
import '../../../data/models/dashboard_metrics_model.dart';
import '../../../data/models/appointment_model.dart';

/// Dashboard states
abstract class DashboardState extends Equatable {
  const DashboardState();

  @override
  List<Object?> get props => [];
}

/// Dashboard initial state
class DashboardInitial extends DashboardState {
  const DashboardInitial();
}

/// Dashboard loading state
class DashboardLoading extends DashboardState {
  const DashboardLoading();
}

/// Dashboard loaded state
class DashboardLoaded extends DashboardState {
  final DashboardMetrics metrics;
  final List<AppointmentModel> todayAppointments;
  final DateTime lastRefreshed;

  const DashboardLoaded({
    required this.metrics,
    required this.todayAppointments,
    required this.lastRefreshed,
  });

  @override
  List<Object?> get props => [metrics, todayAppointments, lastRefreshed];

  DashboardLoaded copyWith({
    DashboardMetrics? metrics,
    List<AppointmentModel>? todayAppointments,
    DateTime? lastRefreshed,
  }) {
    return DashboardLoaded(
      metrics: metrics ?? this.metrics,
      todayAppointments: todayAppointments ?? this.todayAppointments,
      lastRefreshed: lastRefreshed ?? this.lastRefreshed,
    );
  }
}

/// Dashboard refreshing state
class DashboardRefreshing extends DashboardState {
  final DashboardMetrics metrics;
  final List<AppointmentModel> todayAppointments;

  const DashboardRefreshing({
    required this.metrics,
    required this.todayAppointments,
  });

  @override
  List<Object?> get props => [metrics, todayAppointments];
}

/// Dashboard error state
class DashboardError extends DashboardState {
  final String message;

  const DashboardError(this.message);

  @override
  List<Object?> get props => [message];
}
