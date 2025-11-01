import 'package:shared_preferences/shared_preferences.dart';
import '../core/constants/app_constants.dart';

/// Storage Service for managing local data persistence
class StorageService {
  late SharedPreferences _prefs;
  bool _initialized = false;

  /// Initialize the storage service
  Future<void> init() async {
    if (!_initialized) {
      _prefs = await SharedPreferences.getInstance();
      _initialized = true;
    }
  }

  /// Ensure service is initialized
  void _ensureInitialized() {
    if (!_initialized) {
      throw Exception(
          'StorageService not initialized. Call init() first.');
    }
  }

  // Auth Token Management
  Future<bool> saveAccessToken(String token) async {
    _ensureInitialized();
    return await _prefs.setString(AppConstants.accessTokenKey, token);
  }

  Future<String?> getAccessToken() async {
    _ensureInitialized();
    return _prefs.getString(AppConstants.accessTokenKey);
  }

  Future<bool> saveRefreshToken(String token) async {
    _ensureInitialized();
    return await _prefs.setString(AppConstants.refreshTokenKey, token);
  }

  Future<String?> getRefreshToken() async {
    _ensureInitialized();
    return _prefs.getString(AppConstants.refreshTokenKey);
  }

  Future<bool> removeTokens() async {
    _ensureInitialized();
    await _prefs.remove(AppConstants.accessTokenKey);
    await _prefs.remove(AppConstants.refreshTokenKey);
    return true;
  }

  // User Data Management
  Future<bool> saveUserId(String userId) async {
    _ensureInitialized();
    return await _prefs.setString(AppConstants.userIdKey, userId);
  }

  Future<String?> getUserId() async {
    _ensureInitialized();
    return _prefs.getString(AppConstants.userIdKey);
  }

  Future<bool> saveUserEmail(String email) async {
    _ensureInitialized();
    return await _prefs.setString(AppConstants.userEmailKey, email);
  }

  Future<String?> getUserEmail() async {
    _ensureInitialized();
    return _prefs.getString(AppConstants.userEmailKey);
  }

  Future<bool> saveUserName(String name) async {
    _ensureInitialized();
    return await _prefs.setString(AppConstants.userNameKey, name);
  }

  Future<String?> getUserName() async {
    _ensureInitialized();
    return _prefs.getString(AppConstants.userNameKey);
  }

  // Login Status
  Future<bool> saveLoginStatus(bool isLoggedIn) async {
    _ensureInitialized();
    return await _prefs.setBool(AppConstants.isLoggedInKey, isLoggedIn);
  }

  Future<bool> isLoggedIn() async {
    _ensureInitialized();
    return _prefs.getBool(AppConstants.isLoggedInKey) ?? false;
  }

  // Theme Management
  Future<bool> saveDarkMode(bool isDarkMode) async {
    _ensureInitialized();
    return await _prefs.setBool(AppConstants.isDarkModeKey, isDarkMode);
  }

  Future<bool> isDarkMode() async {
    _ensureInitialized();
    return _prefs.getBool(AppConstants.isDarkModeKey) ?? false;
  }

  // Language Management
  Future<bool> saveLanguage(String languageCode) async {
    _ensureInitialized();
    return await _prefs.setString(AppConstants.languageKey, languageCode);
  }

  Future<String?> getLanguage() async {
    _ensureInitialized();
    return _prefs.getString(AppConstants.languageKey);
  }

  // Onboarding Status
  Future<bool> saveOnboardingCompleted(bool completed) async {
    _ensureInitialized();
    return await _prefs.setBool(
        AppConstants.onboardingCompletedKey, completed);
  }

  Future<bool> isOnboardingCompleted() async {
    _ensureInitialized();
    return _prefs.getBool(AppConstants.onboardingCompletedKey) ?? false;
  }

  // Generic String Storage
  Future<bool> saveString(String key, String value) async {
    _ensureInitialized();
    return await _prefs.setString(key, value);
  }

  Future<String?> getString(String key) async {
    _ensureInitialized();
    return _prefs.getString(key);
  }

  // Generic Int Storage
  Future<bool> saveInt(String key, int value) async {
    _ensureInitialized();
    return await _prefs.setInt(key, value);
  }

  Future<int?> getInt(String key) async {
    _ensureInitialized();
    return _prefs.getInt(key);
  }

  // Generic Double Storage
  Future<bool> saveDouble(String key, double value) async {
    _ensureInitialized();
    return await _prefs.setDouble(key, value);
  }

  Future<double?> getDouble(String key) async {
    _ensureInitialized();
    return _prefs.getDouble(key);
  }

  // Generic Bool Storage
  Future<bool> saveBool(String key, bool value) async {
    _ensureInitialized();
    return await _prefs.setBool(key, value);
  }

  Future<bool?> getBool(String key) async {
    _ensureInitialized();
    return _prefs.getBool(key);
  }

  // Generic List Storage
  Future<bool> saveStringList(String key, List<String> value) async {
    _ensureInitialized();
    return await _prefs.setStringList(key, value);
  }

  Future<List<String>?> getStringList(String key) async {
    _ensureInitialized();
    return _prefs.getStringList(key);
  }

  // Remove specific key
  Future<bool> remove(String key) async {
    _ensureInitialized();
    return await _prefs.remove(key);
  }

  // Check if key exists
  Future<bool> containsKey(String key) async {
    _ensureInitialized();
    return _prefs.containsKey(key);
  }

  // Clear all data
  Future<bool> clearAll() async {
    _ensureInitialized();
    return await _prefs.clear();
  }

  // Get all keys
  Future<Set<String>> getAllKeys() async {
    _ensureInitialized();
    return _prefs.getKeys();
  }
}
