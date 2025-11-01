import '../../services/api_service.dart';
import '../models/dashboard_metrics_model.dart';

/// Report Repository
class ReportRepository {
  final ApiService _apiService;

  ReportRepository(this._apiService);

  /// Get revenue report
  Future<Map<String, dynamic>> getRevenueReport({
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

      return response.data['stats'] as Map<String, dynamic>;
    } catch (e) {
      throw Exception('Failed to load revenue report: $e');
    }
  }

  /// Get appointment statistics
  Future<Map<String, dynamic>> getAppointmentStats({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      final queryParams = <String, dynamic>{};

      if (startDate != null) {
        queryParams['start_date'] = startDate.toIso8601String();
      }
      if (endDate != null) {
        queryParams['end_date'] = endDate.toIso8601String();
      }

      final response = await _apiService.get(
        '/appointments/stats',
        queryParameters: queryParams,
      );

      return response.data['stats'] as Map<String, dynamic>;
    } catch (e) {
      throw Exception('Failed to load appointment statistics: $e');
    }
  }

  /// Get service statistics
  Future<Map<String, dynamic>> getServiceStats({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      final queryParams = <String, dynamic>{};

      if (startDate != null) {
        queryParams['start_date'] = startDate.toIso8601String();
      }
      if (endDate != null) {
        queryParams['end_date'] = endDate.toIso8601String();
      }

      final response = await _apiService.get(
        '/services/stats',
        queryParameters: queryParams,
      );

      return response.data['stats'] as Map<String, dynamic>;
    } catch (e) {
      throw Exception('Failed to load service statistics: $e');
    }
  }

  /// Get customer growth report
  Future<Map<String, dynamic>> getCustomerGrowthReport({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      final queryParams = <String, dynamic>{};

      if (startDate != null) {
        queryParams['start_date'] = startDate.toIso8601String();
      }
      if (endDate != null) {
        queryParams['end_date'] = endDate.toIso8601String();
      }

      final response = await _apiService.get(
        '/users/stats',
        queryParameters: queryParams,
      );

      return response.data['stats'] as Map<String, dynamic>;
    } catch (e) {
      throw Exception('Failed to load customer growth report: $e');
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
          'group_by': 'day',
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

  /// Get popular services
  Future<List<Map<String, dynamic>>> getPopularServices({
    DateTime? startDate,
    DateTime? endDate,
    int limit = 10,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'limit': limit.toString(),
      };

      if (startDate != null) {
        queryParams['start_date'] = startDate.toIso8601String();
      }
      if (endDate != null) {
        queryParams['end_date'] = endDate.toIso8601String();
      }

      final response = await _apiService.get(
        '/services/popular',
        queryParameters: queryParams,
      );

      return List<Map<String, dynamic>>.from(
          response.data['services'] as List? ?? []);
    } catch (e) {
      return [];
    }
  }
}
