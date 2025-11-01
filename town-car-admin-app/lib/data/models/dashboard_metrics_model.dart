import 'package:equatable/equatable.dart';

/// Revenue data model for charts
class RevenueData extends Equatable {
  final double totalRevenue;
  final double todayRevenue;
  final double weekRevenue;
  final double monthRevenue;
  final List<DailyRevenue> dailyRevenues;

  const RevenueData({
    required this.totalRevenue,
    required this.todayRevenue,
    required this.weekRevenue,
    required this.monthRevenue,
    required this.dailyRevenues,
  });

  factory RevenueData.fromJson(Map<String, dynamic> json) {
    return RevenueData(
      totalRevenue: (json['total_revenue'] as num?)?.toDouble() ?? 0.0,
      todayRevenue: (json['today_revenue'] as num?)?.toDouble() ?? 0.0,
      weekRevenue: (json['week_revenue'] as num?)?.toDouble() ?? 0.0,
      monthRevenue: (json['month_revenue'] as num?)?.toDouble() ?? 0.0,
      dailyRevenues: (json['daily_revenues'] as List?)
              ?.map((e) => DailyRevenue.fromJson(e as Map<String, dynamic>))
              .toList() ??
          [],
    );
  }

  @override
  List<Object?> get props =>
      [totalRevenue, todayRevenue, weekRevenue, monthRevenue, dailyRevenues];
}

/// Daily revenue model
class DailyRevenue extends Equatable {
  final DateTime date;
  final double amount;

  const DailyRevenue({
    required this.date,
    required this.amount,
  });

  factory DailyRevenue.fromJson(Map<String, dynamic> json) {
    return DailyRevenue(
      date: DateTime.parse(json['date'] as String),
      amount: (json['amount'] as num).toDouble(),
    );
  }

  @override
  List<Object?> get props => [date, amount];
}

/// Dashboard metrics model
class DashboardMetrics extends Equatable {
  final int pendingAppointments;
  final int inProgressAppointments;
  final int totalCustomers;
  final int totalVehicles;
  final RevenueData revenueData;

  const DashboardMetrics({
    required this.pendingAppointments,
    required this.inProgressAppointments,
    required this.totalCustomers,
    required this.totalVehicles,
    required this.revenueData,
  });

  factory DashboardMetrics.empty() {
    return const DashboardMetrics(
      pendingAppointments: 0,
      inProgressAppointments: 0,
      totalCustomers: 0,
      totalVehicles: 0,
      revenueData: RevenueData(
        totalRevenue: 0,
        todayRevenue: 0,
        weekRevenue: 0,
        monthRevenue: 0,
        dailyRevenues: [],
      ),
    );
  }

  @override
  List<Object?> get props => [
        pendingAppointments,
        inProgressAppointments,
        totalCustomers,
        totalVehicles,
        revenueData,
      ];
}
