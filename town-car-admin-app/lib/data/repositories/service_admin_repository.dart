import '../../services/api_service.dart';
import '../models/service_model.dart';

/// Service Admin Repository
class ServiceAdminRepository {
  final ApiService _apiService;

  ServiceAdminRepository(this._apiService);

  /// Get all services
  Future<List<ServiceModel>> getAllServices({
    int page = 1,
    int limit = 50,
    String? category,
    String? search,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'page': page.toString(),
        'limit': limit.toString(),
      };

      if (category != null && category.isNotEmpty) {
        queryParams['category'] = category;
      }
      if (search != null && search.isNotEmpty) {
        queryParams['search'] = search;
      }

      final response = await _apiService.get(
        '/services',
        queryParameters: queryParams,
      );

      final services = response.data['services'] as List?;
      if (services == null) return [];

      return services
          .map((json) => ServiceModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      throw Exception('Failed to load services: $e');
    }
  }

  /// Get service by ID
  Future<ServiceModel> getServiceById(String id) async {
    try {
      final response = await _apiService.get('/services/$id');

      return ServiceModel.fromJson(
          response.data['service'] as Map<String, dynamic>);
    } catch (e) {
      throw Exception('Failed to load service: $e');
    }
  }

  /// Create service
  Future<ServiceModel> createService({
    required String name,
    required String description,
    required String category,
    required double price,
    required int durationMinutes,
    int? warrantyDurationDays,
    List<String>? features,
    String? imageUrl,
    bool isActive = true,
  }) async {
    try {
      final data = <String, dynamic>{
        'name': name,
        'description': description,
        'category': category,
        'price': price,
        'duration_minutes': durationMinutes,
        'is_active': isActive,
      };

      if (warrantyDurationDays != null) {
        data['warranty_duration_days'] = warrantyDurationDays;
      }
      if (features != null && features.isNotEmpty) {
        data['features'] = features;
      }
      if (imageUrl != null && imageUrl.isNotEmpty) {
        data['image_url'] = imageUrl;
      }

      final response = await _apiService.post('/services', data: data);

      return ServiceModel.fromJson(
          response.data['service'] as Map<String, dynamic>);
    } catch (e) {
      throw Exception('Failed to create service: $e');
    }
  }

  /// Update service
  Future<ServiceModel> updateService({
    required String id,
    String? name,
    String? description,
    String? category,
    double? price,
    int? durationMinutes,
    int? warrantyDurationDays,
    List<String>? features,
    String? imageUrl,
    bool? isActive,
  }) async {
    try {
      final data = <String, dynamic>{};

      if (name != null) data['name'] = name;
      if (description != null) data['description'] = description;
      if (category != null) data['category'] = category;
      if (price != null) data['price'] = price;
      if (durationMinutes != null) data['duration_minutes'] = durationMinutes;
      if (warrantyDurationDays != null) {
        data['warranty_duration_days'] = warrantyDurationDays;
      }
      if (features != null) data['features'] = features;
      if (imageUrl != null) data['image_url'] = imageUrl;
      if (isActive != null) data['is_active'] = isActive;

      final response = await _apiService.put('/services/$id', data: data);

      return ServiceModel.fromJson(
          response.data['service'] as Map<String, dynamic>);
    } catch (e) {
      throw Exception('Failed to update service: $e');
    }
  }

  /// Delete service
  Future<void> deleteService(String id) async {
    try {
      await _apiService.delete('/services/$id');
    } catch (e) {
      throw Exception('Failed to delete service: $e');
    }
  }

  /// Toggle service active status
  Future<ServiceModel> toggleServiceStatus(String id, bool isActive) async {
    return await updateService(id: id, isActive: isActive);
  }

  /// Get services by category
  Future<List<ServiceModel>> getServicesByCategory(String category) async {
    return await getAllServices(category: category);
  }
}
