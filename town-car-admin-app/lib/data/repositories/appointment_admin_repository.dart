import '../../services/api_service.dart';
import '../models/appointment_model.dart';

/// Appointment Admin Repository
class AppointmentAdminRepository {
  final ApiService _apiService;

  AppointmentAdminRepository(this._apiService);

  /// Get all appointments with filters
  Future<List<AppointmentModel>> getAllAppointments({
    String? status,
    String? date,
    String? search,
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'page': page.toString(),
        'limit': limit.toString(),
      };

      if (status != null && status.isNotEmpty) {
        queryParams['status'] = status;
      }
      if (date != null && date.isNotEmpty) {
        queryParams['date'] = date;
      }
      if (search != null && search.isNotEmpty) {
        queryParams['search'] = search;
      }

      final response = await _apiService.get(
        '/appointments',
        queryParameters: queryParams,
      );

      final appointments = response.data['appointments'] as List?;
      if (appointments == null) return [];

      return appointments
          .map((json) => AppointmentModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      throw Exception('Failed to load appointments: $e');
    }
  }

  /// Get appointment by ID
  Future<AppointmentModel> getAppointmentById(String id) async {
    try {
      final response = await _apiService.get('/appointments/$id');

      return AppointmentModel.fromJson(
          response.data['appointment'] as Map<String, dynamic>);
    } catch (e) {
      throw Exception('Failed to load appointment: $e');
    }
  }

  /// Update appointment status
  Future<AppointmentModel> updateStatus({
    required String id,
    required String status,
    String? notes,
  }) async {
    try {
      final data = <String, dynamic>{
        'status': status,
      };

      if (notes != null && notes.isNotEmpty) {
        data['notes'] = notes;
      }

      final response = await _apiService.put(
        '/appointments/$id/status',
        data: data,
      );

      return AppointmentModel.fromJson(
          response.data['appointment'] as Map<String, dynamic>);
    } catch (e) {
      throw Exception('Failed to update appointment status: $e');
    }
  }

  /// Assign staff to appointment
  Future<AppointmentModel> assignStaff({
    required String appointmentId,
    required String staffUserId,
  }) async {
    try {
      final response = await _apiService.put(
        '/appointments/$appointmentId/assign-staff',
        data: {'staffUserId': staffUserId},
      );

      return AppointmentModel.fromJson(
          response.data['appointment'] as Map<String, dynamic>);
    } catch (e) {
      throw Exception('Failed to assign staff: $e');
    }
  }

  /// Add mechanic notes to appointment
  Future<void> addMechanicNotes({
    required String id,
    required String notes,
  }) async {
    try {
      await _apiService.post(
        '/appointments/$id/notes',
        data: {'notes': notes},
      );
    } catch (e) {
      throw Exception('Failed to add notes: $e');
    }
  }

  /// Complete appointment
  Future<AppointmentModel> completeAppointment({
    required String id,
    required double actualCost,
    required int mileage,
    String? notes,
  }) async {
    try {
      final data = <String, dynamic>{
        'actualCost': actualCost,
        'mileage': mileage,
      };

      if (notes != null && notes.isNotEmpty) {
        data['notes'] = notes;
      }

      final response = await _apiService.post(
        '/appointments/$id/complete',
        data: data,
      );

      return AppointmentModel.fromJson(
          response.data['appointment'] as Map<String, dynamic>);
    } catch (e) {
      throw Exception('Failed to complete appointment: $e');
    }
  }

  /// Confirm appointment
  Future<AppointmentModel> confirmAppointment(String id) async {
    return await updateStatus(
      id: id,
      status: 'CONFIRMED',
    );
  }

  /// Start service
  Future<AppointmentModel> startService(String id) async {
    return await updateStatus(
      id: id,
      status: 'IN_PROGRESS',
    );
  }

  /// Cancel appointment
  Future<AppointmentModel> cancelAppointment({
    required String id,
    String? reason,
  }) async {
    return await updateStatus(
      id: id,
      status: 'CANCELLED',
      notes: reason,
    );
  }

  /// Get appointments by date
  Future<List<AppointmentModel>> getAppointmentsByDate(DateTime date) async {
    final dateStr =
        '${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}';

    return await getAllAppointments(date: dateStr);
  }

  /// Get appointments by status
  Future<List<AppointmentModel>> getAppointmentsByStatus(String status) async {
    return await getAllAppointments(status: status);
  }
}
