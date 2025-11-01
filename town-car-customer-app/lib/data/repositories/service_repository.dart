import '../../services/api_service.dart';
import '../models/service_model.dart';

/// Service repository for managing service-related API calls
class ServiceRepository {
  final ApiService _apiService;

  ServiceRepository(this._apiService);

  /// Get all services with optional filters
  Future<List<ServiceModel>> getAllServices({
    String? category,
    String? search,
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final queryParameters = <String, dynamic>{
        'page': page,
        'limit': limit,
      };

      if (category != null && category.isNotEmpty) {
        queryParameters['category'] = category;
      }

      if (search != null && search.isNotEmpty) {
        queryParameters['search'] = search;
      }

      final response = await _apiService.get(
        '/services',
        queryParameters: queryParameters,
      );

      final List<dynamic> data = response.data['data'] as List<dynamic>;
      return data.map((json) => ServiceModel.fromJson(json as Map<String, dynamic>)).toList();
    } catch (e) {
      rethrow;
    }
  }

  /// Get service by ID
  Future<ServiceModel> getServiceById(String id) async {
    try {
      final response = await _apiService.get('/services/$id');
      return ServiceModel.fromJson(response.data['data'] as Map<String, dynamic>);
    } catch (e) {
      rethrow;
    }
  }

  /// Get popular services
  Future<List<ServiceModel>> getPopularServices({int limit = 5}) async {
    try {
      final response = await _apiService.get(
        '/services/popular',
        queryParameters: {'limit': limit},
      );

      final List<dynamic> data = response.data['data'] as List<dynamic>;
      return data.map((json) => ServiceModel.fromJson(json as Map<String, dynamic>)).toList();
    } catch (e) {
      rethrow;
    }
  }

  /// Get all service categories
  Future<List<String>> getCategories() async {
    try {
      final response = await _apiService.get('/services/categories');
      final List<dynamic> data = response.data['data'] as List<dynamic>;
      return data.map((category) => category.toString()).toList();
    } catch (e) {
      rethrow;
    }
  }

  /// Search services
  Future<List<ServiceModel>> searchServices(String query) async {
    try {
      final response = await _apiService.get(
        '/services/search',
        queryParameters: {'q': query},
      );

      final List<dynamic> data = response.data['data'] as List<dynamic>;
      return data.map((json) => ServiceModel.fromJson(json as Map<String, dynamic>)).toList();
    } catch (e) {
      rethrow;
    }
  }
}
