import '../core/constants/app_constants.dart';
import '../data/models/user_model.dart';
import 'api_service.dart';
import 'storage_service.dart';

/// Authentication Service for managing user authentication
class AuthService {
  final ApiService _apiService;
  final StorageService _storageService;

  AuthService(this._apiService, this._storageService);

  /// Login with email and password
  Future<UserModel> login({
    required String email,
    required String password,
  }) async {
    try {
      final response = await _apiService.post(
        AppConstants.loginEndpoint,
        data: {
          'email': email,
          'password': password,
        },
      );

      final data = response.data as Map<String, dynamic>;
      final accessToken = data['access_token'] as String;
      final refreshToken = data['refresh_token'] as String;
      final userData = data['user'] as Map<String, dynamic>;

      // Save tokens
      await _storageService.saveAccessToken(accessToken);
      await _storageService.saveRefreshToken(refreshToken);
      await _storageService.saveLoginStatus(true);

      // Parse and save user data
      final user = UserModel.fromJson(userData);
      await _storageService.saveUserId(user.id);
      await _storageService.saveUserEmail(user.email);
      await _storageService.saveUserName(user.fullName);

      return user;
    } catch (e) {
      rethrow;
    }
  }

  /// Register new user
  Future<UserModel> register({
    required String email,
    required String password,
    required String firstName,
    required String lastName,
    String? phoneNumber,
  }) async {
    try {
      final response = await _apiService.post(
        AppConstants.registerEndpoint,
        data: {
          'email': email,
          'password': password,
          'first_name': firstName,
          'last_name': lastName,
          'phone_number': phoneNumber,
        },
      );

      final data = response.data as Map<String, dynamic>;
      final accessToken = data['access_token'] as String;
      final refreshToken = data['refresh_token'] as String;
      final userData = data['user'] as Map<String, dynamic>;

      // Save tokens
      await _storageService.saveAccessToken(accessToken);
      await _storageService.saveRefreshToken(refreshToken);
      await _storageService.saveLoginStatus(true);

      // Parse and save user data
      final user = UserModel.fromJson(userData);
      await _storageService.saveUserId(user.id);
      await _storageService.saveUserEmail(user.email);
      await _storageService.saveUserName(user.fullName);

      return user;
    } catch (e) {
      rethrow;
    }
  }

  /// Logout user
  Future<void> logout() async {
    try {
      // Call logout endpoint
      await _apiService.post(AppConstants.logoutEndpoint);
    } catch (e) {
      // Ignore errors during logout
    } finally {
      // Clear local data
      await _storageService.clearAll();
    }
  }

  /// Forgot password
  Future<void> forgotPassword({required String email}) async {
    try {
      await _apiService.post(
        AppConstants.forgotPasswordEndpoint,
        data: {'email': email},
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Reset password
  Future<void> resetPassword({
    required String token,
    required String newPassword,
  }) async {
    try {
      await _apiService.post(
        AppConstants.resetPasswordEndpoint,
        data: {
          'token': token,
          'password': newPassword,
        },
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Get current user profile
  Future<UserModel> getCurrentUser() async {
    try {
      final response = await _apiService.get(AppConstants.profileEndpoint);
      final userData = response.data as Map<String, dynamic>;
      return UserModel.fromJson(userData);
    } catch (e) {
      rethrow;
    }
  }

  /// Update user profile
  Future<UserModel> updateProfile({
    String? firstName,
    String? lastName,
    String? phoneNumber,
    String? address,
    String? city,
    String? state,
    String? zipCode,
  }) async {
    try {
      final response = await _apiService.put(
        AppConstants.profileEndpoint,
        data: {
          if (firstName != null) 'first_name': firstName,
          if (lastName != null) 'last_name': lastName,
          if (phoneNumber != null) 'phone_number': phoneNumber,
          if (address != null) 'address': address,
          if (city != null) 'city': city,
          if (state != null) 'state': state,
          if (zipCode != null) 'zip_code': zipCode,
        },
      );

      final userData = response.data as Map<String, dynamic>;
      final user = UserModel.fromJson(userData);

      // Update stored user data
      await _storageService.saveUserName(user.fullName);

      return user;
    } catch (e) {
      rethrow;
    }
  }

  /// Upload profile image
  Future<String> uploadProfileImage(String imagePath) async {
    try {
      final response = await _apiService.uploadFile(
        '${AppConstants.profileEndpoint}/image',
        imagePath,
        fileKey: 'image',
      );

      final data = response.data as Map<String, dynamic>;
      return data['image_url'] as String;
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
      await _apiService.post(
        '${AppConstants.profileEndpoint}/change-password',
        data: {
          'current_password': currentPassword,
          'new_password': newPassword,
        },
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Delete account
  Future<void> deleteAccount() async {
    try {
      await _apiService.delete(AppConstants.profileEndpoint);
      await _storageService.clearAll();
    } catch (e) {
      rethrow;
    }
  }

  /// Check if user is logged in
  Future<bool> isLoggedIn() async {
    return await _storageService.isLoggedIn();
  }

  /// Get stored user ID
  Future<String?> getUserId() async {
    return await _storageService.getUserId();
  }

  /// Refresh access token
  Future<void> refreshToken() async {
    try {
      final refreshToken = await _storageService.getRefreshToken();
      if (refreshToken == null) {
        throw Exception('No refresh token available');
      }

      final response = await _apiService.post(
        AppConstants.refreshTokenEndpoint,
        data: {'refresh_token': refreshToken},
      );

      final data = response.data as Map<String, dynamic>;
      final accessToken = data['access_token'] as String;
      final newRefreshToken = data['refresh_token'] as String;

      await _storageService.saveAccessToken(accessToken);
      await _storageService.saveRefreshToken(newRefreshToken);
    } catch (e) {
      // If refresh fails, logout user
      await logout();
      rethrow;
    }
  }
}
