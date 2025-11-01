import '../../services/api_service.dart';
import '../models/notification_model.dart';

/// Notification repository for managing notification-related API calls
class NotificationRepository {
  final ApiService _apiService;

  NotificationRepository(this._apiService);

  /// Get all notifications for the current user
  Future<List<NotificationModel>> getMyNotifications({
    bool? isRead,
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final queryParameters = <String, dynamic>{
        'page': page.toString(),
        'limit': limit.toString(),
      };

      if (isRead != null) {
        queryParameters['is_read'] = isRead.toString();
      }

      final response = await _apiService.get(
        '/notifications/my-notifications',
        queryParameters: queryParameters,
      );

      final List<dynamic> notifications =
          response.data['data']['notifications'] as List<dynamic>;
      return notifications
          .map((json) => NotificationModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  /// Get unread notification count
  Future<int> getUnreadCount() async {
    try {
      final response = await _apiService.get('/notifications/unread-count');
      return response.data['data']['count'] as int;
    } catch (e) {
      rethrow;
    }
  }

  /// Mark notification as read
  Future<void> markAsRead(String id) async {
    try {
      await _apiService.put('/notifications/$id/read');
    } catch (e) {
      rethrow;
    }
  }

  /// Mark all notifications as read
  Future<void> markAllAsRead() async {
    try {
      await _apiService.put('/notifications/mark-all-read');
    } catch (e) {
      rethrow;
    }
  }

  /// Delete notification
  Future<void> deleteNotification(String id) async {
    try {
      await _apiService.delete('/notifications/$id');
    } catch (e) {
      rethrow;
    }
  }

  /// Delete all notifications
  Future<void> deleteAllNotifications() async {
    try {
      await _apiService.delete('/notifications/clear-all');
    } catch (e) {
      rethrow;
    }
  }

  /// Get notification by ID
  Future<NotificationModel> getNotificationById(String id) async {
    try {
      final response = await _apiService.get('/notifications/$id');
      return NotificationModel.fromJson(
        response.data['data']['notification'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Update notification preferences
  Future<void> updateNotificationPreferences(
    Map<String, bool> preferences,
  ) async {
    try {
      await _apiService.put(
        '/notifications/preferences',
        data: preferences,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Get notification preferences
  Future<Map<String, bool>> getNotificationPreferences() async {
    try {
      final response = await _apiService.get('/notifications/preferences');
      return Map<String, bool>.from(
        response.data['data']['preferences'] as Map<dynamic, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }
}
