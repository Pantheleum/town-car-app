import '../../services/api_service.dart';
import '../models/user_model.dart';
import '../models/vehicle_model.dart';
import '../models/appointment_model.dart';
import '../models/payment_model.dart';

/// Customer Repository
class CustomerRepository {
  final ApiService _apiService;

  CustomerRepository(this._apiService);

  /// Get all customers
  Future<List<UserModel>> getAllCustomers({
    String? search,
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'role': 'CUSTOMER',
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
      throw Exception('Failed to load customers: $e');
    }
  }

  /// Get customer by ID
  Future<UserModel> getCustomerById(String id) async {
    try {
      final response = await _apiService.get('/users/$id');

      return UserModel.fromJson(response.data['user'] as Map<String, dynamic>);
    } catch (e) {
      throw Exception('Failed to load customer: $e');
    }
  }

  /// Get customer vehicles
  Future<List<VehicleModel>> getCustomerVehicles(String customerId) async {
    try {
      final response = await _apiService.get(
        '/vehicles',
        queryParameters: {'customerId': customerId},
      );

      final vehicles = response.data['vehicles'] as List?;
      if (vehicles == null) return [];

      return vehicles
          .map((json) => VehicleModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      throw Exception('Failed to load customer vehicles: $e');
    }
  }

  /// Get customer appointments
  Future<List<AppointmentModel>> getCustomerAppointments(
      String customerId) async {
    try {
      final response = await _apiService.get(
        '/appointments',
        queryParameters: {'customerId': customerId},
      );

      final appointments = response.data['appointments'] as List?;
      if (appointments == null) return [];

      return appointments
          .map((json) => AppointmentModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      throw Exception('Failed to load customer appointments: $e');
    }
  }

  /// Get customer payments
  Future<List<PaymentModel>> getCustomerPayments(String customerId) async {
    try {
      final response = await _apiService.get(
        '/payments',
        queryParameters: {'customerId': customerId},
      );

      final payments = response.data['payments'] as List?;
      if (payments == null) return [];

      return payments
          .map((json) => PaymentModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      throw Exception('Failed to load customer payments: $e');
    }
  }

  /// Update customer status
  Future<void> updateCustomerStatus({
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
      throw Exception('Failed to update customer status: $e');
    }
  }

  /// Activate customer
  Future<void> activateCustomer(String id) async {
    return await updateCustomerStatus(id: id, status: 'ACTIVE');
  }

  /// Suspend customer
  Future<void> suspendCustomer({
    required String id,
    String? reason,
  }) async {
    return await updateCustomerStatus(
      id: id,
      status: 'SUSPENDED',
      reason: reason,
    );
  }

  /// Deactivate customer
  Future<void> deactivateCustomer({
    required String id,
    String? reason,
  }) async {
    return await updateCustomerStatus(
      id: id,
      status: 'INACTIVE',
      reason: reason,
    );
  }
}
