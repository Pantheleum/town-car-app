import '../../services/api_service.dart';
import '../models/vehicle_model.dart';

/// Vehicle repository for managing vehicle-related API calls
class VehicleRepository {
  final ApiService _apiService;

  VehicleRepository(this._apiService);

  /// Get all vehicles for the current user
  Future<List<VehicleModel>> getMyVehicles() async {
    try {
      final response = await _apiService.get('/vehicles/my-vehicles');
      final List<dynamic> data = response.data['data'] as List<dynamic>;
      return data.map((json) => VehicleModel.fromJson(json as Map<String, dynamic>)).toList();
    } catch (e) {
      rethrow;
    }
  }

  /// Get vehicle by ID
  Future<VehicleModel> getVehicleById(String id) async {
    try {
      final response = await _apiService.get('/vehicles/$id');
      return VehicleModel.fromJson(response.data['data'] as Map<String, dynamic>);
    } catch (e) {
      rethrow;
    }
  }

  /// Add a new vehicle
  Future<VehicleModel> addVehicle(Map<String, dynamic> data) async {
    try {
      final response = await _apiService.post('/vehicles', data: data);
      return VehicleModel.fromJson(response.data['data'] as Map<String, dynamic>);
    } catch (e) {
      rethrow;
    }
  }

  /// Update existing vehicle
  Future<VehicleModel> updateVehicle(String id, Map<String, dynamic> data) async {
    try {
      final response = await _apiService.put('/vehicles/$id', data: data);
      return VehicleModel.fromJson(response.data['data'] as Map<String, dynamic>);
    } catch (e) {
      rethrow;
    }
  }

  /// Delete vehicle
  Future<void> deleteVehicle(String id) async {
    try {
      await _apiService.delete('/vehicles/$id');
    } catch (e) {
      rethrow;
    }
  }

  /// Update vehicle mileage
  Future<VehicleModel> updateMileage(String id, int mileage) async {
    try {
      final response = await _apiService.patch(
        '/vehicles/$id/mileage',
        data: {'mileage': mileage},
      );
      return VehicleModel.fromJson(response.data['data'] as Map<String, dynamic>);
    } catch (e) {
      rethrow;
    }
  }

  /// Get service history for a vehicle
  Future<List<Map<String, dynamic>>> getServiceHistory(String vehicleId) async {
    try {
      final response = await _apiService.get('/vehicles/$vehicleId/service-history');
      final List<dynamic> data = response.data['data'] as List<dynamic>;
      return data.map((json) => json as Map<String, dynamic>).toList();
    } catch (e) {
      rethrow;
    }
  }
}
