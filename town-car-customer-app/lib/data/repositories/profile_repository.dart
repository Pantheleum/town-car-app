import '../../services/api_service.dart';
import '../models/user_model.dart';

/// Profile repository for managing user profile-related API calls
class ProfileRepository {
  final ApiService _apiService;

  ProfileRepository(this._apiService);

  /// Get current user profile
  Future<UserModel> getMyProfile() async {
    try {
      final response = await _apiService.get('/profile');
      return UserModel.fromJson(
        response.data['data']['user'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Update user profile
  Future<UserModel> updateProfile(Map<String, dynamic> data) async {
    try {
      final response = await _apiService.put('/profile', data: data);
      return UserModel.fromJson(
        response.data['data']['user'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Upload profile image
  Future<String> uploadProfileImage(String imagePath) async {
    try {
      final response = await _apiService.uploadFile(
        '/profile/upload-photo',
        imagePath,
        fileKey: 'photo',
      );
      return response.data['data']['photo_url'] as String;
    } catch (e) {
      rethrow;
    }
  }

  /// Delete profile image
  Future<void> deleteProfileImage() async {
    try {
      await _apiService.delete('/profile/photo');
    } catch (e) {
      rethrow;
    }
  }

  /// Change password
  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    try {
      await _apiService.put(
        '/profile/change-password',
        data: {
          'current_password': currentPassword,
          'new_password': newPassword,
        },
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Update email
  Future<UserModel> updateEmail({
    required String email,
    required String password,
  }) async {
    try {
      final response = await _apiService.put(
        '/profile/update-email',
        data: {
          'email': email,
          'password': password,
        },
      );
      return UserModel.fromJson(
        response.data['data']['user'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Update phone number
  Future<UserModel> updatePhoneNumber(String phoneNumber) async {
    try {
      final response = await _apiService.put(
        '/profile/update-phone',
        data: {'phone_number': phoneNumber},
      );
      return UserModel.fromJson(
        response.data['data']['user'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Delete account
  Future<void> deleteAccount(String password) async {
    try {
      await _apiService.delete(
        '/profile/delete-account',
        data: {'password': password},
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Get account statistics
  Future<Map<String, dynamic>> getAccountStats() async {
    try {
      final response = await _apiService.get('/profile/stats');
      return response.data['data'] as Map<String, dynamic>;
    } catch (e) {
      rethrow;
    }
  }

  /// Update notification settings
  Future<void> updateNotificationSettings(
    Map<String, bool> settings,
  ) async {
    try {
      await _apiService.put(
        '/profile/notification-settings',
        data: settings,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Get notification settings
  Future<Map<String, bool>> getNotificationSettings() async {
    try {
      final response = await _apiService.get('/profile/notification-settings');
      return Map<String, bool>.from(
        response.data['data']['settings'] as Map<dynamic, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }
}
