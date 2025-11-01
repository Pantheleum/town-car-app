# Town Car Customer App

A Flutter mobile application for customers to book and manage auto service appointments.

## Features

### Authentication
- User registration and login
- Password reset functionality
- JWT-based authentication
- Secure token storage

### Core Features
- **Home Dashboard**: Quick access to all features
- **Service Booking**: Browse and book auto services
- **Vehicle Management**: Add and manage multiple vehicles
- **Appointments**: View and manage service appointments
- **Payments**: Secure payment processing with Stripe
- **Profile Management**: Update personal information and preferences
- **Settings**: Dark mode, notifications, and preferences

## Architecture

This app follows **Clean Architecture** principles with **BLoC** state management:

```
lib/
├── core/                 # Core utilities and configuration
│   ├── constants/        # App-wide constants
│   ├── theme/           # Theme configuration
│   ├── utils/           # Helper utilities
│   └── config/          # Routes and app config
├── data/                # Data layer
│   ├── models/          # Data models
│   ├── repositories/    # Repository implementations
│   └── providers/       # Data providers
├── domain/              # Domain layer
│   ├── entities/        # Business entities
│   └── usecases/        # Business use cases
├── presentation/        # Presentation layer
│   ├── screens/         # UI screens
│   ├── widgets/         # Reusable widgets
│   └── blocs/          # State management (BLoC)
└── services/            # External services
    ├── api_service.dart      # HTTP client
    ├── auth_service.dart     # Authentication
    └── storage_service.dart  # Local storage
```

## Prerequisites

- Flutter SDK 3.0 or higher
- Dart SDK 3.0 or higher
- Android Studio / Xcode for mobile development
- iOS 12.0+ / Android 5.0+ target devices

## Installation

### 1. Clone the repository

```bash
cd town-car-customer-app
```

### 2. Install dependencies

```bash
flutter pub get
```

### 3. Configure Firebase

1. Create a Firebase project at https://console.firebase.google.com
2. Add Android and iOS apps to your Firebase project
3. Download `google-services.json` (Android) and `GoogleService-Info.plist` (iOS)
4. Place them in:
   - Android: `android/app/google-services.json`
   - iOS: `ios/Runner/GoogleService-Info.plist`

### 4. Configure API endpoints

Edit `lib/core/constants/app_constants.dart`:

```dart
static const String baseUrl = 'YOUR_API_BASE_URL';
static const String apiKey = 'YOUR_API_KEY';
```

### 5. Configure Stripe

Update Stripe keys in `app_constants.dart`:

```dart
static const String stripePublishableKey = 'YOUR_STRIPE_PUBLISHABLE_KEY';
```

## Running the App

### Development Mode

```bash
# Run on connected device/emulator
flutter run

# Run on specific device
flutter run -d <device_id>

# Run with hot reload
flutter run --hot
```

### Build for Production

#### Android

```bash
# Build APK
flutter build apk --release

# Build App Bundle
flutter build appbundle --release
```

#### iOS

```bash
# Build IPA
flutter build ios --release
```

## Project Structure Details

### Core Layer
- **theme/**: Material Design 3 theme with light/dark mode support
- **constants/**: API endpoints, error messages, configuration values
- **config/**: Navigation routes and app configuration

### Data Layer
- **models/**: JSON serializable data models
- **repositories/**: Data repository implementations
- **providers/**: Data source providers

### Presentation Layer
- **screens/**: Feature-based screen organization
  - `auth/`: Authentication screens
  - `home/`: Home and main navigation
  - `booking/`: Service booking flow
  - `vehicles/`: Vehicle management
  - `appointments/`: Appointment management
  - `payments/`: Payment processing
  - `profile/`: User profile and settings
- **widgets/**: Reusable UI components
- **blocs/**: BLoC state management

### Services Layer
- **api_service.dart**: Dio-based HTTP client with interceptors
- **auth_service.dart**: Authentication and user management
- **storage_service.dart**: SharedPreferences wrapper

## Key Dependencies

```yaml
dependencies:
  # State Management
  flutter_bloc: ^8.1.3

  # Networking
  dio: ^5.3.3

  # Local Storage
  shared_preferences: ^2.2.2
  hive: ^2.2.3

  # Firebase
  firebase_core: ^2.24.2
  firebase_auth: ^4.15.3
  firebase_messaging: ^14.7.9

  # UI Components
  cached_network_image: ^3.3.0
  flutter_spinkit: ^5.2.0

  # Payments
  flutter_stripe: ^10.1.0

  # Forms
  flutter_form_builder: ^9.1.1

  # Date & Time
  intl: ^0.18.1
  table_calendar: ^3.0.9
```

## Testing

```bash
# Run all tests
flutter test

# Run tests with coverage
flutter test --coverage

# Run integration tests
flutter test integration_test
```

## Code Quality

```bash
# Analyze code
flutter analyze

# Format code
flutter format .

# Check for outdated packages
flutter pub outdated
```

## Environment Configuration

Create different environment configurations:

### Development
```bash
flutter run --dart-define=ENV=dev
```

### Staging
```bash
flutter run --dart-define=ENV=staging
```

### Production
```bash
flutter run --dart-define=ENV=prod
```

## Troubleshooting

### Common Issues

1. **Build fails on Android**
   - Ensure Android SDK is properly installed
   - Check `android/build.gradle` for correct SDK versions
   - Run `flutter clean` and `flutter pub get`

2. **iOS build fails**
   - Update CocoaPods: `pod repo update`
   - Clean iOS build: `cd ios && pod deintegrate && pod install`

3. **Firebase not working**
   - Verify Firebase configuration files are in correct locations
   - Check package name matches Firebase console

4. **API errors**
   - Verify API base URL in constants
   - Check network connectivity
   - Validate API credentials

## Performance Optimization

- Images are cached using `cached_network_image`
- API responses are cached locally with Hive
- Lazy loading for lists
- Code splitting for reduced initial load time
- Tree shaking enabled in release builds

## Security

- JWT tokens stored securely using `flutter_secure_storage`
- API requests use HTTPS
- Sensitive data encrypted
- Certificate pinning for production
- Input validation on all forms

## Contributing

1. Create a feature branch
2. Make your changes
3. Write tests
4. Ensure code passes analysis: `flutter analyze`
5. Format code: `flutter format .`
6. Submit a pull request

## License

Copyright © 2024 Town Car. All rights reserved.

## Support

For support, email support@towncar.com or visit our documentation at https://docs.towncar.com
