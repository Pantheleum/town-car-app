import '../../services/api_service.dart';
import '../models/user_model.dart';

/// Staff Repository
class StaffRepository {
  final ApiService _apiService;

  StaffRepository(this._apiService);

  /// Get all staff members
  Future<List<UserModel>> getAllStaff({
    String? search,
    int page = 1,
    int limit = 50,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'role': 'STAFF',
        'page': page.toString(),
        'limit': limit.toString(),
      };

      if (search != null && search.isNotEmpty) {
        queryParams['search'] = search;
      }

      final response = await _apiService.get(
        '/users',
        queryParameters: queryParams,
      );

      final users = response.data['users'] as List?;
      if (users == null) return [];

      return users
          .map((json) => UserModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      throw Exception('Failed to load staff: $e');
    }
  }

  /// Get staff member by ID
  Future<UserModel> getStaffById(String id) async {
    try {
      final response = await _apiService.get('/users/$id');

      return UserModel.fromJson(response.data['user'] as Map<String, dynamic>);
    } catch (e) {
      throw Exception('Failed to load staff member: $e');
    }
  }

  /// Get available staff members
  Future<List<UserModel>> getAvailableStaff() async {
    try {
      final response = await _apiService.get(
        '/users',
        queryParameters: {
          'role': 'STAFF',
          'status': 'ACTIVE',
        },
      );

      final users = response.data['users'] as List?;
      if (users == null) return [];

      return users
          .map((json) => UserModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      throw Exception('Failed to load available staff: $e');
    }
  }

  /// Update staff status
  Future<void> updateStaffStatus({
    required String id,
    required String status,
    String? reason,
  }) async {
    try {
      final data = <String, dynamic>{
        'status': status,
      };

      if (reason != null && reason.isNotEmpty) {
        data['reason'] = reason;
      }

      await _apiService.put(
        '/users/$id/status',
        data: data,
      );
    } catch (e) {
      throw Exception('Failed to update staff status: $e');
    }
  }
}
