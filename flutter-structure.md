# Town Car Flutter Apps - Complete Project Structure

## Customer App Structure

```
town_car_customer_app/
│
├── android/                          # Android native code
├── ios/                              # iOS native code
├── web/                              # Web support (optional)
│
├── assets/
│   ├── images/
│   │   ├── logo.png
│   │   ├── placeholder_vehicle.png
│   │   └── ...
│   ├── icons/
│   │   ├── services/
│   │   └── ...
│   └── fonts/
│       └── ...
│
├── lib/
│   ├── main.dart                     # App entry point
│   │
│   ├── config/
│   │   ├── app_config.dart           # App configuration
│   │   ├── theme.dart                # App theme
│   │   ├── routes.dart               # Route definitions
│   │   └── constants.dart            # App constants
│   │
│   ├── core/
│   │   ├── constants/
│   │   │   ├── api_constants.dart
│   │   │   ├── app_constants.dart
│   │   │   └── storage_constants.dart
│   │   │
│   │   ├── errors/
│   │   │   ├── exceptions.dart
│   │   │   └── failures.dart
│   │   │
│   │   └── services/
│   │       ├── api_service.dart      # HTTP client
│   │       ├── storage_service.dart  # Local storage
│   │       ├── auth_service.dart     # Authentication
│   │       └── notification_service.dart
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── presentation/
│   │   │   │   ├── pages/
│   │   │   │   │   ├── splash_page.dart
│   │   │   │   │   ├── welcome_page.dart
│   │   │   │   │   ├── login_page.dart
│   │   │   │   │   ├── signup_page.dart
│   │   │   │   │   ├── forgot_password_page.dart
│   │   │   │   │   └── verify_email_page.dart
│   │   │   │   │
│   │   │   │   ├── widgets/
│   │   │   │   │   ├── auth_button.dart
│   │   │   │   │   ├── auth_text_field.dart
│   │   │   │   │   └── social_login_button.dart
│   │   │   │   │
│   │   │   │   └── bloc/
│   │   │   │       ├── auth_bloc.dart
│   │   │   │       ├── auth_event.dart
│   │   │   │       └── auth_state.dart
│   │   │   │
│   │   │   ├── domain/
│   │   │   │   ├── models/
│   │   │   │   │   └── user.dart
│   │   │   │   │
│   │   │   │   └── repositories/
│   │   │   │       └── auth_repository.dart
│   │   │   │
│   │   │   └── data/
│   │   │       ├── providers/
│   │   │       │   └── auth_provider.dart
│   │   │       │
│   │   │       └── repositories/
│   │   │           └── auth_repository_impl.dart
│   │   │
│   │   ├── home/
│   │   │   ├── presentation/
│   │   │   │   ├── pages/
│   │   │   │   │   └── home_page.dart
│   │   │   │   │
│   │   │   │   ├── widgets/
│   │   │   │   │   ├── quick_action_card.dart
│   │   │   │   │   ├── upcoming_appointment_card.dart
│   │   │   │   │   └── vehicle_selector.dart
│   │   │   │   │
│   │   │   │   └── bloc/
│   │   │   │       ├── home_bloc.dart
│   │   │   │       ├── home_event.dart
│   │   │   │       └── home_state.dart
│   │   │   │
│   │   │   └── domain/
│   │   │       └── models/
│   │   │           └── dashboard_data.dart
│   │   │
│   │   ├── vehicles/
│   │   │   ├── presentation/
│   │   │   │   ├── pages/
│   │   │   │   │   ├── my_vehicles_page.dart
│   │   │   │   │   ├── add_vehicle_page.dart
│   │   │   │   │   ├── edit_vehicle_page.dart
│   │   │   │   │   └── vehicle_details_page.dart
│   │   │   │   │
│   │   │   │   ├── widgets/
│   │   │   │   │   ├── vehicle_card.dart
│   │   │   │   │   └── vehicle_form.dart
│   │   │   │   │
│   │   │   │   └── bloc/
│   │   │   │       ├── vehicles_bloc.dart
│   │   │   │       ├── vehicles_event.dart
│   │   │   │       └── vehicles_state.dart
│   │   │   │
│   │   │   ├── domain/
│   │   │   │   ├── models/
│   │   │   │   │   └── vehicle.dart
│   │   │   │   │
│   │   │   │   └── repositories/
│   │   │   │       └── vehicle_repository.dart
│   │   │   │
│   │   │   └── data/
│   │   │       ├── providers/
│   │   │       │   └── vehicle_provider.dart
│   │   │       │
│   │   │       └── repositories/
│   │   │           └── vehicle_repository_impl.dart
│   │   │
│   │   ├── appointments/
│   │   │   ├── presentation/
│   │   │   │   ├── pages/
│   │   │   │   │   ├── appointments_page.dart
│   │   │   │   │   ├── book_appointment_page.dart
│   │   │   │   │   ├── appointment_details_page.dart
│   │   │   │   │   └── reschedule_page.dart
│   │   │   │   │
│   │   │   │   ├── widgets/
│   │   │   │   │   ├── appointment_card.dart
│   │   │   │   │   ├── service_selector.dart
│   │   │   │   │   ├── date_time_picker.dart
│   │   │   │   │   └── time_slot_selector.dart
│   │   │   │   │
│   │   │   │   └── bloc/
│   │   │   │       ├── appointments_bloc.dart
│   │   │   │       ├── booking_bloc.dart
│   │   │   │       └── ...
│   │   │   │
│   │   │   ├── domain/
│   │   │   │   ├── models/
│   │   │   │   │   ├── appointment.dart
│   │   │   │   │   └── time_slot.dart
│   │   │   │   │
│   │   │   │   └── repositories/
│   │   │   │       └── appointment_repository.dart
│   │   │   │
│   │   │   └── data/
│   │   │       └── ...
│   │   │
│   │   ├── services/
│   │   │   ├── presentation/
│   │   │   │   ├── pages/
│   │   │   │   │   ├── services_page.dart
│   │   │   │   │   └── service_details_page.dart
│   │   │   │   │
│   │   │   │   ├── widgets/
│   │   │   │   │   ├── service_card.dart
│   │   │   │   │   └── service_category_chip.dart
│   │   │   │   │
│   │   │   │   └── bloc/
│   │   │   │       └── services_bloc.dart
│   │   │   │
│   │   │   └── domain/
│   │   │       └── models/
│   │   │           ├── service.dart
│   │   │           └── service_category.dart
│   │   │
│   │   ├── payments/
│   │   │   ├── presentation/
│   │   │   │   ├── pages/
│   │   │   │   │   ├── payment_page.dart
│   │   │   │   │   ├── payment_methods_page.dart
│   │   │   │   │   └── payment_history_page.dart
│   │   │   │   │
│   │   │   │   ├── widgets/
│   │   │   │   │   ├── payment_method_card.dart
│   │   │   │   │   └── card_input_form.dart
│   │   │   │   │
│   │   │   │   └── bloc/
│   │   │   │       └── payment_bloc.dart
│   │   │   │
│   │   │   └── domain/
│   │   │       └── models/
│   │   │           ├── payment.dart
│   │   │           └── payment_method.dart
│   │   │
│   │   ├── history/
│   │   │   ├── presentation/
│   │   │   │   ├── pages/
│   │   │   │   │   ├── service_history_page.dart
│   │   │   │   │   └── invoice_page.dart
│   │   │   │   │
│   │   │   │   └── widgets/
│   │   │   │       └── history_card.dart
│   │   │   │
│   │   │   └── domain/
│   │   │       └── models/
│   │   │           ├── service_record.dart
│   │   │           └── invoice.dart
│   │   │
│   │   ├── tracking/
│   │   │   ├── presentation/
│   │   │   │   ├── pages/
│   │   │   │   │   └── service_tracking_page.dart
│   │   │   │   │
│   │   │   │   └── widgets/
│   │   │   │       └── progress_indicator.dart
│   │   │   │
│   │   │   └── domain/
│   │   │       └── models/
│   │   │           └── service_status.dart
│   │   │
│   │   ├── profile/
│   │   │   ├── presentation/
│   │   │   │   ├── pages/
│   │   │   │   │   ├── profile_page.dart
│   │   │   │   │   ├── edit_profile_page.dart
│   │   │   │   │   ├── settings_page.dart
│   │   │   │   │   └── change_password_page.dart
│   │   │   │   │
│   │   │   │   └── widgets/
│   │   │   │       └── profile_info_card.dart
│   │   │   │
│   │   │   └── domain/
│   │   │       └── models/
│   │   │           └── user_profile.dart
│   │   │
│   │   ├── loyalty/
│   │   │   ├── presentation/
│   │   │   │   ├── pages/
│   │   │   │   │   └── rewards_page.dart
│   │   │   │   │
│   │   │   │   └── widgets/
│   │   │   │       └── reward_card.dart
│   │   │   │
│   │   │   └── domain/
│   │   │       └── models/
│   │   │           └── reward.dart
│   │   │
│   │   └── notifications/
│   │       ├── presentation/
│   │       │   ├── pages/
│   │       │   │   └── notifications_page.dart
│   │       │   │
│   │       │   └── widgets/
│   │       │       └── notification_card.dart
│   │       │
│   │       └── domain/
│   │           └── models/
│   │               └── notification.dart
│   │
│   ├── shared/
│   │   ├── widgets/
│   │   │   ├── custom_button.dart
│   │   │   ├── custom_text_field.dart
│   │   │   ├── loading_indicator.dart
│   │   │   ├── error_widget.dart
│   │   │   ├── empty_state_widget.dart
│   │   │   └── ...
│   │   │
│   │   ├── models/
│   │   │   └── api_response.dart
│   │   │
│   │   └── utils/
│   │       ├── validators.dart
│   │       ├── formatters.dart
│   │       └── extensions.dart
│   │
│   └── app.dart                      # Main app widget
│
├── test/
│   ├── unit/
│   ├── widget/
│   └── integration/
│
├── pubspec.yaml                      # Dependencies
└── README.md
```

---

## Admin App Structure

```
town_car_admin_app/
│
├── Similar structure to customer app
├── lib/
│   ├── features/
│   │   ├── dashboard/
│   │   ├── appointments/
│   │   ├── customers/
│   │   ├── services/
│   │   ├── payments/
│   │   ├── inventory/
│   │   ├── staff/
│   │   ├── reports/
│   │   └── settings/
```

---

## Setup Script

Create `setup-flutter.sh`:

```bash
#!/bin/bash

echo "🚀 Setting up Town Car Flutter Apps..."

# Create Customer App
flutter create town_car_customer_app --org com.towncar
cd town_car_customer_app

# Create directory structure
mkdir -p lib/{config,core/{constants,errors,services},features/{auth,home,vehicles,appointments,services,payments,history,tracking,profile,loyalty,notifications}/{presentation/{pages,widgets,bloc},domain/{models,repositories},data/{providers,repositories}},shared/{widgets,models,utils}}

# Create empty files (examples)
touch lib/config/{app_config,theme,routes,constants}.dart
touch lib/core/services/{api_service,storage_service,auth_service,notification_service}.dart

echo "✅ Customer app structure created!"

cd ..

# Create Admin App
flutter create town_car_admin_app --org com.towncar
cd town_car_admin_app

# Similar structure creation...

echo "✅ Admin app structure created!"

echo "📦 Installing dependencies..."

# Customer App
cd ../town_car_customer_app

flutter pub add flutter_bloc
flutter pub add dio
flutter pub add shared_preferences
flutter pub add firebase_core
flutter pub add firebase_auth
flutter pub add firebase_messaging
flutter pub add google_sign_in
flutter pub add sign_in_with_apple
flutter pub add cached_network_image
flutter pub add flutter_stripe
flutter pub add image_picker
flutter pub add intl
flutter pub add equatable

flutter pub add --dev flutter_test
flutter pub add --dev mockito
flutter pub add --dev build_runner

echo "✅ Customer app dependencies installed!"

# Admin App
cd ../town_car_admin_app
# Similar dependency installation...

echo "🎉 Flutter apps setup complete!"
```

---

## pubspec.yaml (Customer App)

```yaml
name: town_car_customer_app
description: Town Car Customer Mobile Application
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.0.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter

  # State Management
  flutter_bloc: ^8.1.3
  equatable: ^2.0.5

  # HTTP & API
  dio: ^5.3.2
  retrofit: ^4.0.1
  json_annotation: ^4.8.1

  # Local Storage
  shared_preferences: ^2.2.1
  flutter_secure_storage: ^9.0.0

  # Firebase
  firebase_core: ^2.15.1
  firebase_auth: ^4.9.0
  firebase_messaging: ^14.6.7
  firebase_analytics: ^10.4.5
  firebase_crashlytics: ^3.3.5

  # Authentication
  google_sign_in: ^6.1.4
  sign_in_with_apple: ^5.0.0

  # Payments
  flutter_stripe: ^9.3.0

  # UI & Images
  cached_network_image: ^3.2.3
  image_picker: ^1.0.2
  flutter_svg: ^2.0.7
  lottie: ^2.6.0

  # Utilities
  intl: ^0.18.1
  timeago: ^3.5.0
  url_launcher: ^6.1.12

  # Icons
  cupertino_icons: ^1.0.5

dev_dependencies:
  flutter_test:
    sdk: flutter

  # Code Generation
  build_runner: ^2.4.6
  json_serializable: ^6.7.1
  retrofit_generator: ^7.0.8

  # Testing
  mockito: ^5.4.2
  bloc_test: ^9.1.4

  # Linting
  flutter_lints: ^2.0.3

flutter:
  uses-material-design: true

  assets:
    - assets/images/
    - assets/icons/
    - assets/fonts/

  fonts:
    - family: Roboto
      fonts:
        - asset: assets/fonts/Roboto-Regular.ttf
        - asset: assets/fonts/Roboto-Bold.ttf
          weight: 700
```

---

## Key Configuration Files

### lib/main.dart

```dart
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:firebase_core/firebase_core.dart';
import 'config/theme.dart';
import 'config/routes.dart';
import 'core/services/api_service.dart';
import 'core/services/storage_service.dart';
import 'core/services/notification_service.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Initialize Firebase
  await Firebase.initializeApp();

  // Initialize services
  await StorageService.init();
  await NotificationService.init();

  runApp(const TownCarApp());
}

class TownCarApp extends StatelessWidget {
  const TownCarApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Town Car',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: ThemeMode.system,
      onGenerateRoute: AppRoutes.generateRoute,
      initialRoute: AppRoutes.splash,
    );
  }
}
```

### lib/config/theme.dart

```dart
import 'package:flutter/material.dart';

class AppTheme {
  // Colors
  static const Color primaryColor = Color(0xFF2563EB);
  static const Color secondaryColor = Color(0xFFF59E0B);
  static const Color successColor = Color(0xFF10B981);
  static const Color errorColor = Color(0xFFEF4444);
  static const Color backgroundColor = Color(0xFFF9FAFB);

  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      primaryColor: primaryColor,
      scaffoldBackgroundColor: backgroundColor,
      colorScheme: ColorScheme.light(
        primary: primaryColor,
        secondary: secondaryColor,
        error: errorColor,
        background: backgroundColor,
      ),
      appBarTheme: const AppBarTheme(
        elevation: 0,
        centerTitle: true,
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: primaryColor,
          foregroundColor: Colors.white,
          padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(8),
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: BorderSide(color: Colors.grey.shade300),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: BorderSide(color: Colors.grey.shade300),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: primaryColor, width: 2),
        ),
      ),
    );
  }

  static ThemeData get darkTheme {
    // Define dark theme
    return ThemeData.dark();
  }
}
```

### lib/config/routes.dart

```dart
import 'package:flutter/material.dart';
import '../features/auth/presentation/pages/splash_page.dart';
import '../features/auth/presentation/pages/login_page.dart';
import '../features/home/presentation/pages/home_page.dart';

class AppRoutes {
  static const String splash = '/';
  static const String login = '/login';
  static const String signup = '/signup';
  static const String home = '/home';
  static const String vehicles = '/vehicles';
  static const String bookAppointment = '/book-appointment';
  // Add more routes...

  static Route<dynamic> generateRoute(RouteSettings settings) {
    switch (settings.name) {
      case splash:
        return MaterialPageRoute(builder: (_) => const SplashPage());
      case login:
        return MaterialPageRoute(builder: (_) => const LoginPage());
      case home:
        return MaterialPageRoute(builder: (_) => const HomePage());
      default:
        return MaterialPageRoute(
          builder: (_) => Scaffold(
            body: Center(
              child: Text('No route defined for ${settings.name}'),
            ),
          ),
        );
    }
  }
}
```

---

## Next Steps

1. Run setup script: `bash setup-flutter.sh`
2. Configure Firebase for iOS and Android
3. Add google-services.json (Android) and GoogleService-Info.plist (iOS)
4. Implement authentication screens
5. Build out features module by module

---

**This Flutter structure follows clean architecture principles and is ready for scalable development!**
