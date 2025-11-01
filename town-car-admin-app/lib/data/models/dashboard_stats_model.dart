import 'package:equatable/equatable.dart';

/// Dashboard statistics model
class DashboardStatsModel extends Equatable {
  final int todayAppointments;
  final int pendingAppointments;
  final int completedAppointments;
  final double todayRevenue;
  final double monthRevenue;
  final int totalCustomers;
  final int activeCustomers;
  final int lowStockItems;
  final List<AppointmentStat>? recentAppointments;

  const DashboardStatsModel({
    required this.todayAppointments,
    required this.pendingAppointments,
    required this.completedAppointments,
    required this.todayRevenue,
    required this.monthRevenue,
    required this.totalCustomers,
    required this.activeCustomers,
    required this.lowStockItems,
    this.recentAppointments,
  });

  String get formattedTodayRevenue => '\$${todayRevenue.toStringAsFixed(2)}';
  String get formattedMonthRevenue => '\$${monthRevenue.toStringAsFixed(2)}';

  /// Create DashboardStatsModel from JSON
  factory DashboardStatsModel.fromJson(Map<String, dynamic> json) {
    return DashboardStatsModel(
      todayAppointments: json['today_appointments'] as int? ?? 0,
      pendingAppointments: json['pending_appointments'] as int? ?? 0,
      completedAppointments: json['completed_appointments'] as int? ?? 0,
      todayRevenue: (json['today_revenue'] as num?)?.toDouble() ?? 0.0,
      monthRevenue: (json['month_revenue'] as num?)?.toDouble() ?? 0.0,
      totalCustomers: json['total_customers'] as int? ?? 0,
      activeCustomers: json['active_customers'] as int? ?? 0,
      lowStockItems: json['low_stock_items'] as int? ?? 0,
      recentAppointments: json['recent_appointments'] != null
          ? (json['recent_appointments'] as List)
              .map((e) => AppointmentStat.fromJson(e as Map<String, dynamic>))
              .toList()
          : null,
    );
  }

  /// Convert DashboardStatsModel to JSON
  Map<String, dynamic> toJson() {
    return {
      'today_appointments': todayAppointments,
      'pending_appointments': pendingAppointments,
      'completed_appointments': completedAppointments,
      'today_revenue': todayRevenue,
      'month_revenue': monthRevenue,
      'total_customers': totalCustomers,
      'active_customers': activeCustomers,
      'low_stock_items': lowStockItems,
      'recent_appointments':
          recentAppointments?.map((e) => e.toJson()).toList(),
    };
  }

  @override
  List<Object?> get props => [
        todayAppointments,
        pendingAppointments,
        completedAppointments,
        todayRevenue,
        monthRevenue,
        totalCustomers,
        activeCustomers,
        lowStockItems,
        recentAppointments,
      ];
}

/// Simplified appointment stat for dashboard
class AppointmentStat extends Equatable {
  final String id;
  final String customerName;
  final String serviceName;
  final DateTime scheduledDateTime;
  final String status;

  const AppointmentStat({
    required this.id,
    required this.customerName,
    required this.serviceName,
    required this.scheduledDateTime,
    required this.status,
  });

  factory AppointmentStat.fromJson(Map<String, dynamic> json) {
    return AppointmentStat(
      id: json['id'] as String,
      customerName: json['customer_name'] as String,
      serviceName: json['service_name'] as String,
      scheduledDateTime:
          DateTime.parse(json['scheduled_date_time'] as String),
      status: json['status'] as String,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'customer_name': customerName,
      'service_name': serviceName,
      'scheduled_date_time': scheduledDateTime.toIso8601String(),
      'status': status,
    };
  }

  @override
  List<Object?> get props => [
        id,
        customerName,
        serviceName,
        scheduledDateTime,
        status,
      ];
}
