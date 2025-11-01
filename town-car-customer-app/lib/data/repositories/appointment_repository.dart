import '../../services/api_service.dart';
import '../models/appointment_model.dart';
import '../models/time_slot.dart';

/// Appointment repository for managing appointment-related API calls
class AppointmentRepository {
  final ApiService _apiService;

  AppointmentRepository(this._apiService);

  /// Get all appointments for the current user with filters
  Future<List<AppointmentModel>> getMyAppointments({
    String? status,
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final queryParameters = <String, dynamic>{
        'page': page.toString(),
        'limit': limit.toString(),
      };

      if (status != null && status.isNotEmpty) {
        queryParameters['status'] = status;
      }

      final response = await _apiService.get(
        '/appointments/my-appointments',
        queryParameters: queryParameters,
      );

      final List<dynamic> appointments =
          response.data['data']['appointments'] as List<dynamic>;
      return appointments
          .map((json) => AppointmentModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  /// Get appointment by ID
  Future<AppointmentModel> getAppointmentById(String id) async {
    try {
      final response = await _apiService.get('/appointments/$id');
      return AppointmentModel.fromJson(
        response.data['data']['appointment'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Check available time slots for a specific date
  Future<List<TimeSlot>> checkAvailability({
    required DateTime date,
    int duration = 60,
  }) async {
    try {
      final response = await _apiService.get(
        '/appointments/available-slots',
        queryParameters: {
          'date': date.toIso8601String(),
          'duration': duration.toString(),
        },
      );

      final List<dynamic> slots = response.data['data']['slots'] as List<dynamic>;
      return slots
          .map((json) => TimeSlot.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  /// Create a new appointment
  Future<AppointmentModel> createAppointment({
    required String vehicleId,
    required List<String> serviceIds,
    required DateTime scheduledAt,
    String? notes,
  }) async {
    try {
      final response = await _apiService.post(
        '/appointments',
        data: {
          'vehicle_id': vehicleId,
          'service_ids': serviceIds,
          'scheduled_at': scheduledAt.toIso8601String(),
          if (notes != null && notes.isNotEmpty) 'notes': notes,
        },
      );

      return AppointmentModel.fromJson(
        response.data['data']['appointment'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Update appointment (reschedule or update notes)
  Future<AppointmentModel> updateAppointment({
    required String id,
    DateTime? scheduledAt,
    String? notes,
  }) async {
    try {
      final data = <String, dynamic>{};
      if (scheduledAt != null) {
        data['scheduled_at'] = scheduledAt.toIso8601String();
      }
      if (notes != null) {
        data['notes'] = notes;
      }

      final response = await _apiService.put(
        '/appointments/$id',
        data: data,
      );

      return AppointmentModel.fromJson(
        response.data['data']['appointment'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Cancel appointment with reason
  Future<void> cancelAppointment(String id, String reason) async {
    try {
      await _apiService.put(
        '/appointments/$id/cancel',
        data: {'reason': reason},
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Get upcoming appointments (quick access)
  Future<List<AppointmentModel>> getUpcomingAppointments() async {
    try {
      final response = await _apiService.get(
        '/appointments/my-appointments',
        queryParameters: {
          'status': 'confirmed,pending',
          'limit': '5',
          'sort': 'scheduled_at',
        },
      );

      final List<dynamic> appointments =
          response.data['data']['appointments'] as List<dynamic>;
      return appointments
          .map((json) => AppointmentModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  /// Get appointment history (completed and cancelled)
  Future<List<AppointmentModel>> getAppointmentHistory({
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final response = await _apiService.get(
        '/appointments/my-appointments',
        queryParameters: {
          'status': 'completed,cancelled',
          'page': page.toString(),
          'limit': limit.toString(),
          'sort': '-scheduled_at',
        },
      );

      final List<dynamic> appointments =
          response.data['data']['appointments'] as List<dynamic>;
      return appointments
          .map((json) => AppointmentModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  /// Confirm appointment (if needs customer confirmation)
  Future<AppointmentModel> confirmAppointment(String id) async {
    try {
      final response = await _apiService.put('/appointments/$id/confirm');
      return AppointmentModel.fromJson(
        response.data['data']['appointment'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }
}
