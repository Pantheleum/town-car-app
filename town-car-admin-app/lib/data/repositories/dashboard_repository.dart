import '../../services/api_service.dart';
import '../models/dashboard_metrics_model.dart';
import '../models/appointment_model.dart';

/// Dashboard repository for admin metrics
class DashboardRepository {
  final ApiService _apiService;

  DashboardRepository(this._apiService);

  /// Get dashboard metrics
  Future<DashboardMetrics> getMetrics() async {
    try {
      // Make multiple API calls in parallel to gather metrics
      final results = await Future.wait([
        _getAppointmentCount('PENDING'),
        _getAppointmentCount('IN_PROGRESS'),
        _getCustomerCount(),
        _getVehicleCount(),
        _getRevenueStats(),
      ]);

      return DashboardMetrics(
        pendingAppointments: results[0] as int,
        inProgressAppointments: results[1] as int,
        totalCustomers: results[2] as int,
        totalVehicles: results[3] as int,
        revenueData: results[4] as RevenueData,
      );
    } catch (e) {
      throw Exception('Failed to load dashboard metrics: $e');
    }
  }

  /// Get appointment count by status
  Future<int> _getAppointmentCount(String status) async {
    try {
      final response = await _apiService.get(
        '/appointments',
        queryParameters: {
          'status': status,
          'limit': '1',
        },
      );

      // Assuming the API returns pagination metadata
      return (response.data['meta']?['total'] as int?) ?? 0;
    } catch (e) {
      return 0;
    }
  }

  /// Get total customer count
  Future<int> _getCustomerCount() async {
    try {
      final response = await _apiService.get(
        '/users',
        queryParameters: {
          'role': 'CUSTOMER',
          'limit': '1',
        },
      );

      return (response.data['meta']?['total'] as int?) ?? 0;
    } catch (e) {
      return 0;
    }
  }

  /// Get total vehicle count
  Future<int> _getVehicleCount() async {
    try {
      final response = await _apiService.get(
        '/vehicles',
        queryParameters: {
          'limit': '1',
        },
      );

      return (response.data['meta']?['total'] as int?) ?? 0;
    } catch (e) {
      return 0;
    }
  }

  /// Get revenue statistics
  Future<RevenueData> _getRevenueStats() async {
    try {
      final response = await _apiService.get('/payments/stats');

      return RevenueData.fromJson(
          response.data['stats'] as Map<String, dynamic>);
    } catch (e) {
      return const RevenueData(
        totalRevenue: 0,
        todayRevenue: 0,
        weekRevenue: 0,
        monthRevenue: 0,
        dailyRevenues: [],
      );
    }
  }

  /// Get today's appointments
  Future<List<AppointmentModel>> getTodayAppointments() async {
    try {
      final today = DateTime.now();
      final dateStr =
          '${today.year}-${today.month.toString().padLeft(2, '0')}-${today.day.toString().padLeft(2, '0')}';

      final response = await _apiService.get('/appointments/date/$dateStr');

      final appointments = response.data['appointments'] as List?;
      if (appointments == null) return [];

      return appointments
          .map((json) => AppointmentModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      throw Exception('Failed to load today\'s appointments: $e');
    }
  }

  /// Get recent appointments
  Future<List<AppointmentModel>> getRecentAppointments({int limit = 10}) async {
    try {
      final response = await _apiService.get(
        '/appointments',
        queryParameters: {
          'limit': limit.toString(),
          'sort': 'created_at',
          'order': 'desc',
        },
      );

      final appointments = response.data['appointments'] as List?;
      if (appointments == null) return [];

      return appointments
          .map((json) => AppointmentModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      throw Exception('Failed to load recent appointments: $e');
    }
  }

  /// Get revenue over time
  Future<List<DailyRevenue>> getRevenueOverTime({
    required DateTime startDate,
    required DateTime endDate,
  }) async {
    try {
      final response = await _apiService.get(
        '/payments/stats',
        queryParameters: {
          'start_date': startDate.toIso8601String(),
          'end_date': endDate.toIso8601String(),
        },
      );

      final dailyRevenues = response.data['daily_revenues'] as List?;
      if (dailyRevenues == null) return [];

      return dailyRevenues
          .map((json) => DailyRevenue.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      return [];
    }
  }
}
