/// Application-wide constants
class AppConstants {
  // App Info
  static const String appName = 'Town Car';
  static const String appVersion = '1.0.0';
  static const String appDescription = 'Book auto services with ease';

  // API Configuration
  // For local development use:
  // - Android emulator: http://10.0.2.2:3000/api/v1
  // - iOS simulator: http://localhost:3000/api/v1
  // - Physical device: http://<YOUR_IP>:3000/api/v1
  // For production: https://api.towncar.com/api/v1
  static const String baseUrl = 'http://localhost:3000/api/v1';
  static const String apiKey = 'YOUR_API_KEY_HERE';
  static const int apiTimeout = 30000; // 30 seconds
  static const int maxRetries = 3; // Number of retry attempts for failed requests

  // API Endpoints
  static const String authEndpoint = '/auth';
  static const String loginEndpoint = '/auth/login';
  static const String registerEndpoint = '/auth/register';
  static const String refreshTokenEndpoint = '/auth/refresh';
  static const String logoutEndpoint = '/auth/logout';
  static const String forgotPasswordEndpoint = '/auth/forgot-password';
  static const String resetPasswordEndpoint = '/auth/reset-password';

  static const String servicesEndpoint = '/services';
  static const String bookingsEndpoint = '/bookings';
  static const String appointmentsEndpoint = '/appointments';
  static const String vehiclesEndpoint = '/vehicles';
  static const String paymentsEndpoint = '/payments';
  static const String profileEndpoint = '/profile';
  static const String notificationsEndpoint = '/notifications';

  // Firebase Configuration (Replace with your actual values)
  static const String firebaseApiKey = 'YOUR_FIREBASE_API_KEY';
  static const String firebaseAppId = 'YOUR_FIREBASE_APP_ID';
  static const String firebaseProjectId = 'YOUR_FIREBASE_PROJECT_ID';
  static const String firebaseMessagingSenderId = 'YOUR_MESSAGING_SENDER_ID';

  // Stripe Configuration
  static const String stripePublishableKey = 'YOUR_STRIPE_PUBLISHABLE_KEY';
  static const String stripeMerchantId = 'YOUR_STRIPE_MERCHANT_ID';

  // Storage Keys
  static const String accessTokenKey = 'access_token';
  static const String refreshTokenKey = 'refresh_token';
  static const String userIdKey = 'user_id';
  static const String userEmailKey = 'user_email';
  static const String userNameKey = 'user_name';
  static const String isLoggedInKey = 'is_logged_in';
  static const String isDarkModeKey = 'is_dark_mode';
  static const String languageKey = 'language';
  static const String onboardingCompletedKey = 'onboarding_completed';

  // Pagination
  static const int defaultPageSize = 20;
  static const int maxPageSize = 100;

  // Validation
  static const int minPasswordLength = 8;
  static const int maxPasswordLength = 32;
  static const int minNameLength = 2;
  static const int maxNameLength = 50;

  // Date Formats
  static const String dateFormat = 'yyyy-MM-dd';
  static const String timeFormat = 'HH:mm';
  static const String dateTimeFormat = 'yyyy-MM-dd HH:mm:ss';
  static const String displayDateFormat = 'MMM dd, yyyy';
  static const String displayTimeFormat = 'hh:mm a';
  static const String displayDateTimeFormat = 'MMM dd, yyyy hh:mm a';

  // Service Categories
  static const List<String> serviceCategories = [
    'Oil Change',
    'Tire Service',
    'Brake Service',
    'Engine Diagnostics',
    'Transmission Service',
    'Battery Service',
    'Air Conditioning',
    'Wheel Alignment',
    'General Inspection',
    'Other Services',
  ];

  // Appointment Status
  static const String statusPending = 'pending';
  static const String statusConfirmed = 'confirmed';
  static const String statusInProgress = 'in_progress';
  static const String statusCompleted = 'completed';
  static const String statusCancelled = 'cancelled';

  // Payment Status
  static const String paymentPending = 'pending';
  static const String paymentProcessing = 'processing';
  static const String paymentCompleted = 'completed';
  static const String paymentFailed = 'failed';
  static const String paymentRefunded = 'refunded';

  // Payment Methods
  static const String paymentMethodCard = 'card';
  static const String paymentMethodCash = 'cash';
  static const String paymentMethodApplePay = 'apple_pay';
  static const String paymentMethodGooglePay = 'google_pay';

  // Error Messages
  static const String errorGeneral = 'Something went wrong. Please try again.';
  static const String errorNetwork = 'No internet connection. Please check your network.';
  static const String errorTimeout = 'Request timeout. Please try again.';
  static const String errorUnauthorized = 'Unauthorized. Please login again.';
  static const String errorNotFound = 'Resource not found.';
  static const String errorServer = 'Server error. Please try again later.';
  static const String errorInvalidCredentials = 'Invalid email or password.';
  static const String errorEmailExists = 'Email already exists.';
  static const String errorInvalidEmail = 'Please enter a valid email address.';
  static const String errorInvalidPassword = 'Password must be at least 8 characters.';
  static const String errorPasswordMismatch = 'Passwords do not match.';
  static const String errorRequiredField = 'This field is required.';

  // Success Messages
  static const String successLogin = 'Login successful!';
  static const String successRegister = 'Registration successful!';
  static const String successPasswordReset = 'Password reset successful!';
  static const String successBooking = 'Booking created successfully!';
  static const String successPayment = 'Payment completed successfully!';
  static const String successProfileUpdate = 'Profile updated successfully!';

  // Image Assets
  static const String logoPath = 'assets/images/logo.png';
  static const String logoWhitePath = 'assets/images/logo_white.png';
  static const String splashPath = 'assets/images/splash.png';
  static const String onboardingPath = 'assets/images/onboarding';
  static const String placeholderPath = 'assets/images/placeholder.png';

  // Animation Assets
  static const String loadingAnimation = 'assets/animations/loading.json';
  static const String successAnimation = 'assets/animations/success.json';
  static const String errorAnimation = 'assets/animations/error.json';
  static const String emptyAnimation = 'assets/animations/empty.json';

  // Support
  static const String supportEmail = 'support@towncar.com';
  static const String supportPhone = '+1-800-TOWNCAR';
  static const String websiteUrl = 'https://towncar.com';
  static const String privacyPolicyUrl = 'https://towncar.com/privacy';
  static const String termsOfServiceUrl = 'https://towncar.com/terms';

  // Social Media
  static const String facebookUrl = 'https://facebook.com/towncar';
  static const String twitterUrl = 'https://twitter.com/towncar';
  static const String instagramUrl = 'https://instagram.com/towncar';

  // Feature Flags
  static const bool enablePushNotifications = true;
  static const bool enableAnalytics = true;
  static const bool enableCrashReporting = true;
  static const bool enableDarkMode = true;
  static const bool enableBiometricAuth = true;

  // Cache Duration (in minutes)
  static const int cacheExpiryDuration = 60;
  static const int imagesCacheExpiry = 1440; // 24 hours

  // Map Configuration
  static const double defaultLatitude = 37.7749;
  static const double defaultLongitude = -122.4194;
  static const double defaultZoom = 15.0;

  // Vehicle Types
  static const List<String> vehicleTypes = [
    'Sedan',
    'SUV',
    'Truck',
    'Van',
    'Motorcycle',
    'Other',
  ];

  // Time Slots
  static const List<String> timeSlots = [
    '08:00 AM',
    '09:00 AM',
    '10:00 AM',
    '11:00 AM',
    '12:00 PM',
    '01:00 PM',
    '02:00 PM',
    '03:00 PM',
    '04:00 PM',
    '05:00 PM',
    '06:00 PM',
  ];

  // Regex Patterns
  static const String emailPattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$';
  static const String phonePattern = r'^\+?[\d\s\-\(\)]+$';
  static const String zipCodePattern = r'^\d{5}(-\d{4})?$';

  // Limits
  static const int maxImageSize = 5242880; // 5MB
  static const int maxImagesPerUpload = 5;
  static const int maxDescriptionLength = 500;
}
