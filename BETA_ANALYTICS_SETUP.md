# Beta Analytics Setup Guide - Town Car

## Table of Contents
1. [Overview](#overview)
2. [Firebase Analytics Setup](#firebase-analytics-setup)
3. [Custom Events to Track](#custom-events-to-track)
4. [Implementation Code](#implementation-code)
5. [Dashboard Setup](#dashboard-setup)
6. [Mixpanel Setup](#mixpanel-setup-optional)

---

## Overview

### Analytics Goals

- Track user behavior and feature usage
- Identify bottlenecks in user flows
- Measure conversion rates
- Monitor retention and engagement
- Detect performance issues
- Guide product decisions with data

### Tools

**Firebase Analytics** (Primary):
- Free and integrated with Firebase
- Real-time analytics
- User properties and audiences
- Automatic event tracking
- Integration with Crashlytics

**Mixpanel** (Optional):
- Advanced funnel analysis
- Cohort analysis
- A/B testing capabilities
- Retention reports
- User segmentation

---

## Firebase Analytics Setup

### Step 1: Create Firebase Project

1. **Go to Firebase Console**
   - Visit: https://console.firebase.google.com
   - Sign in with Google account

2. **Create Project**
   - Click "Add project"
   - Project name: `Town Car Production` (or `Town Car Beta` for testing)
   - Enable Google Analytics: Yes
   - Choose Analytics account or create new
   - Click "Create project"

3. **Wait for Setup**
   - Takes 1-2 minutes
   - Click "Continue" when ready

---

### Step 2: Add iOS App

1. **Register iOS App**
   - Click iOS icon
   - Bundle ID: `com.towncar.customer` (Customer App)
   - App nickname: `Town Car Customer`
   - App Store ID: (leave blank for now)
   - Click "Register app"

2. **Download Config File**
   - Download `GoogleService-Info.plist`
   - Save securely

3. **Add to Xcode Project**
   ```bash
   cd town-car-customer-app/ios
   # Copy GoogleService-Info.plist to ios/Runner/
   ```
   - In Xcode, right-click Runner folder
   - "Add Files to Runner"
   - Select GoogleService-Info.plist
   - Ensure "Copy items if needed" is checked
   - Target: Runner

4. **Install Firebase SDK**

   **pubspec.yaml**:
   ```yaml
   dependencies:
     firebase_core: ^2.24.0
     firebase_analytics: ^10.8.0
   ```

   Run:
   ```bash
   flutter pub get
   cd ios
   pod install
   ```

---

### Step 3: Add Android App

1. **Register Android App**
   - Click Android icon
   - Package name: `com.towncar.customer`
   - App nickname: `Town Car Customer`
   - Click "Register app"

2. **Download Config File**
   - Download `google-services.json`

3. **Add to Android Project**
   ```bash
   # Copy to android/app/
   cp google-services.json town-car-customer-app/android/app/
   ```

4. **Configure Build.gradle**

   **android/build.gradle**:
   ```gradle
   buildscript {
       dependencies {
           classpath 'com.google.gms:google-services:4.4.0'
       }
   }
   ```

   **android/app/build.gradle**:
   ```gradle
   apply plugin: 'com.android.application'
   apply plugin: 'com.google.gms.google-services' // Add this line
   ```

---

### Step 4: Initialize Firebase in App

**lib/main.dart**:
```dart
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_analytics/firebase_analytics.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Initialize Firebase
  await Firebase.initializeApp();

  runApp(MyApp());
}

class MyApp extends StatelessWidget {
  // Create FirebaseAnalytics instance
  static FirebaseAnalytics analytics = FirebaseAnalytics.instance;
  static FirebaseAnalyticsObserver observer =
      FirebaseAnalyticsObserver(analytics: analytics);

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Town Car',
      navigatorObservers: [observer], // Add observer
      home: SplashScreen(),
    );
  }
}
```

---

### Step 5: Create Analytics Service

**lib/services/analytics_service.dart**:
```dart
import 'package:firebase_analytics/firebase_analytics.dart';

class AnalyticsService {
  final FirebaseAnalytics _analytics = FirebaseAnalytics.instance;

  // Get analytics instance
  FirebaseAnalytics get analytics => _analytics;

  // Log custom event
  Future<void> logEvent({
    required String name,
    Map<String, dynamic>? parameters,
  }) async {
    await _analytics.logEvent(
      name: name,
      parameters: parameters,
    );
  }

  // Set user properties
  Future<void> setUserProperties({
    required String userId,
    String? userType,
    String? membershipLevel,
  }) async {
    await _analytics.setUserId(id: userId);
    if (userType != null) {
      await _analytics.setUserProperty(name: 'user_type', value: userType);
    }
    if (membershipLevel != null) {
      await _analytics.setUserProperty(
        name: 'membership_level',
        value: membershipLevel,
      );
    }
  }

  // Set current screen
  Future<void> setCurrentScreen({
    required String screenName,
    String? screenClass,
  }) async {
    await _analytics.logScreenView(
      screenName: screenName,
      screenClass: screenClass ?? screenName,
    );
  }
}
```

---

## Custom Events to Track

### Authentication Events

**1. Sign Up Started**
```dart
await analyticsService.logEvent(
  name: 'signup_started',
  parameters: {
    'method': 'email', // or 'google', 'apple'
    'screen': 'registration_screen',
  },
);
```

**2. Sign Up Completed**
```dart
await analyticsService.logEvent(
  name: 'signup_completed',
  parameters: {
    'method': 'email',
    'user_id': userId,
    'timestamp': DateTime.now().toIso8601String(),
  },
);
```

**3. Login**
```dart
await analyticsService.logEvent(
  name: 'login',
  parameters: {
    'method': 'email',
    'success': true,
  },
);
```

**4. Logout**
```dart
await analyticsService.logEvent(
  name: 'logout',
  parameters: {
    'session_duration': sessionDuration,
  },
);
```

---

### Vehicle Management Events

**5. Vehicle Added**
```dart
await analyticsService.logEvent(
  name: 'vehicle_added',
  parameters: {
    'make': vehicle.make,
    'model': vehicle.model,
    'year': vehicle.year,
    'is_first_vehicle': isFirstVehicle,
  },
);
```

**6. Vehicle Edited**
```dart
await analyticsService.logEvent(
  name: 'vehicle_edited',
  parameters: {
    'vehicle_id': vehicleId,
    'fields_changed': ['mileage', 'color'],
  },
);
```

**7. Vehicle Deleted**
```dart
await analyticsService.logEvent(
  name: 'vehicle_deleted',
  parameters: {
    'vehicle_id': vehicleId,
    'had_service_history': hasHistory,
  },
);
```

---

### Service Browsing Events

**8. Services Viewed**
```dart
await analyticsService.logEvent(
  name: 'services_viewed',
  parameters: {
    'category': category,
    'services_count': servicesCount,
  },
);
```

**9. Service Details Viewed**
```dart
await analyticsService.logEvent(
  name: 'service_details_viewed',
  parameters: {
    'service_id': serviceId,
    'service_name': serviceName,
    'price': price,
  },
);
```

**10. Service Search**
```dart
await analyticsService.logEvent(
  name: 'service_search',
  parameters: {
    'search_term': searchTerm,
    'results_count': resultsCount,
  },
);
```

---

### Booking Events

**11. Booking Started**
```dart
await analyticsService.logEvent(
  name: 'booking_started',
  parameters: {
    'service_id': serviceId,
    'service_name': serviceName,
    'vehicle_id': vehicleId,
  },
);
```

**12. Date Selected**
```dart
await analyticsService.logEvent(
  name: 'booking_date_selected',
  parameters: {
    'selected_date': selectedDate,
    'days_from_now': daysFromNow,
  },
);
```

**13. Time Slot Selected**
```dart
await analyticsService.logEvent(
  name: 'booking_time_selected',
  parameters: {
    'time_slot': timeSlot,
    'service_center_id': serviceCenterId,
  },
);
```

**14. Booking Completed**
```dart
await analyticsService.logEvent(
  name: 'booking_completed',
  parameters: {
    'service_id': serviceId,
    'service_name': serviceName,
    'appointment_id': appointmentId,
    'total_cost': totalCost,
    'booking_duration_seconds': bookingDuration,
  },
);
```

**15. Booking Abandoned**
```dart
await analyticsService.logEvent(
  name: 'booking_abandoned',
  parameters: {
    'abandoned_at_step': currentStep,
    'service_id': serviceId,
  },
);
```

---

### Payment Events

**16. Payment Method Added**
```dart
await analyticsService.logEvent(
  name: 'payment_method_added',
  parameters: {
    'payment_type': 'card', // or 'paypal', etc.
    'is_first_payment_method': isFirst,
  },
);
```

**17. Payment Started**
```dart
await analyticsService.logEvent(
  name: 'payment_started',
  parameters: {
    'amount': amount,
    'currency': 'USD',
    'appointment_id': appointmentId,
  },
);
```

**18. Payment Completed**
```dart
await analyticsService.logEvent(
  name: 'purchase', // Use Firebase's predefined event
  parameters: {
    'transaction_id': transactionId,
    'value': amount,
    'currency': 'USD',
    'items': [
      {
        'item_id': serviceId,
        'item_name': serviceName,
        'price': price,
      }
    ],
  },
);
```

**19. Payment Failed**
```dart
await analyticsService.logEvent(
  name: 'payment_failed',
  parameters: {
    'error_code': errorCode,
    'error_message': errorMessage,
    'amount': amount,
  },
);
```

---

### Appointment Management Events

**20. Appointment Viewed**
```dart
await analyticsService.logEvent(
  name: 'appointment_viewed',
  parameters: {
    'appointment_id': appointmentId,
    'status': appointmentStatus,
  },
);
```

**21. Appointment Rescheduled**
```dart
await analyticsService.logEvent(
  name: 'appointment_rescheduled',
  parameters: {
    'appointment_id': appointmentId,
    'original_date': originalDate,
    'new_date': newDate,
    'days_until_appointment': daysUntil,
  },
);
```

**22. Appointment Cancelled**
```dart
await analyticsService.logEvent(
  name: 'appointment_cancelled',
  parameters: {
    'appointment_id': appointmentId,
    'cancellation_reason': reason,
    'days_until_appointment': daysUntil,
    'refund_amount': refundAmount,
  },
);
```

---

### Notification Events

**23. Notification Received**
```dart
await analyticsService.logEvent(
  name: 'notification_received',
  parameters: {
    'notification_type': notificationType,
    'appointment_id': appointmentId,
  },
);
```

**24. Notification Opened**
```dart
await analyticsService.logEvent(
  name: 'notification_opened',
  parameters: {
    'notification_type': notificationType,
    'time_since_received': timeSince,
  },
);
```

---

### Screen View Events

```dart
// Automatically tracked with FirebaseAnalyticsObserver
// Or manually log:
await analyticsService.setCurrentScreen(
  screenName: 'home_screen',
);
```

**Key Screens to Track**:
- splash_screen
- login_screen
- registration_screen
- home_screen
- services_screen
- booking_screen
- appointment_details_screen
- payment_screen
- profile_screen
- settings_screen

---

### Error Events

**25. Error Occurred**
```dart
await analyticsService.logEvent(
  name: 'error_occurred',
  parameters: {
    'error_type': errorType,
    'error_message': errorMessage,
    'screen': currentScreen,
    'fatal': isFatal,
  },
);
```

---

### User Engagement Events

**26. App Opened**
```dart
await analyticsService.logEvent(
  name: 'app_opened',
  parameters: {
    'source': 'notification', // or 'icon', 'deeplink'
  },
);
```

**27. Feature Used**
```dart
await analyticsService.logEvent(
  name: 'feature_used',
  parameters: {
    'feature_name': featureName,
    'screen': currentScreen,
  },
);
```

---

## Implementation Code

### Analytics Wrapper Class

**lib/core/analytics/analytics_wrapper.dart**:
```dart
import 'package:firebase_analytics/firebase_analytics.dart';

class AnalyticsWrapper {
  static final AnalyticsWrapper _instance = AnalyticsWrapper._internal();
  factory AnalyticsWrapper() => _instance;
  AnalyticsWrapper._internal();

  final FirebaseAnalytics _analytics = FirebaseAnalytics.instance;

  // Auth Events
  Future<void> logSignupStarted(String method) async {
    await _analytics.logEvent(
      name: 'signup_started',
      parameters: {'method': method},
    );
  }

  Future<void> logSignupCompleted(String userId, String method) async {
    await _analytics.logEvent(
      name: 'signup_completed',
      parameters: {
        'user_id': userId,
        'method': method,
      },
    );
    await _analytics.setUserId(id: userId);
  }

  Future<void> logLogin(String method, bool success) async {
    await _analytics.logLogin(loginMethod: method);
  }

  // Vehicle Events
  Future<void> logVehicleAdded(Map<String, dynamic> vehicleData) async {
    await _analytics.logEvent(
      name: 'vehicle_added',
      parameters: vehicleData,
    );
  }

  // Booking Events
  Future<void> logBookingStarted(String serviceId, String serviceName) async {
    await _analytics.logEvent(
      name: 'booking_started',
      parameters: {
        'service_id': serviceId,
        'service_name': serviceName,
      },
    );
  }

  Future<void> logBookingCompleted(
    String appointmentId,
    String serviceId,
    double amount,
    int duration,
  ) async {
    await _analytics.logEvent(
      name: 'booking_completed',
      parameters: {
        'appointment_id': appointmentId,
        'service_id': serviceId,
        'amount': amount,
        'duration_seconds': duration,
      },
    );
  }

  // Payment Events
  Future<void> logPaymentCompleted(
    String transactionId,
    double amount,
    String serviceId,
    String serviceName,
  ) async {
    await _analytics.logPurchase(
      transactionId: transactionId,
      value: amount,
      currency: 'USD',
      items: [
        AnalyticsEventItem(
          itemId: serviceId,
          itemName: serviceName,
          price: amount,
        ),
      ],
    );
  }

  // Screen Tracking
  Future<void> logScreenView(String screenName) async {
    await _analytics.logScreenView(screenName: screenName);
  }

  // Error Tracking
  Future<void> logError(String errorType, String message, {bool fatal = false}) async {
    await _analytics.logEvent(
      name: 'error_occurred',
      parameters: {
        'error_type': errorType,
        'message': message,
        'fatal': fatal,
      },
    );
  }

  // User Properties
  Future<void> setUserProperties({
    String? userId,
    String? membershipLevel,
    int? vehicleCount,
  }) async {
    if (userId != null) await _analytics.setUserId(id: userId);
    if (membershipLevel != null) {
      await _analytics.setUserProperty(
        name: 'membership_level',
        value: membershipLevel,
      );
    }
    if (vehicleCount != null) {
      await _analytics.setUserProperty(
        name: 'vehicle_count',
        value: vehicleCount.toString(),
      );
    }
  }
}
```

---

### Usage in Bloc/Cubit

**Example in AuthBloc**:
```dart
class AuthBloc extends Bloc<AuthEvent, AuthState> {
  final AnalyticsWrapper analytics;

  AuthBloc({required this.analytics}) : super(AuthInitial()) {
    on<SignUpRequested>(_onSignUpRequested);
    on<LoginRequested>(_onLoginRequested);
  }

  Future<void> _onSignUpRequested(
    SignUpRequested event,
    Emitter<AuthState> emit,
  ) async {
    // Log signup started
    await analytics.logSignupStarted('email');

    try {
      emit(AuthLoading());
      final user = await authRepository.signUp(event.email, event.password);

      // Log signup completed
      await analytics.logSignupCompleted(user.id, 'email');
      await analytics.setUserProperties(userId: user.id);

      emit(AuthAuthenticated(user: user));
    } catch (e) {
      // Log error
      await analytics.logError('signup_error', e.toString());
      emit(AuthError(message: e.toString()));
    }
  }
}
```

---

## Dashboard Setup

### Firebase Analytics Dashboard

**Access Dashboard**:
1. Go to Firebase Console
2. Select your project
3. Click "Analytics" in left menu
4. Click "Dashboard"

**Key Reports**:

1. **Overview**
   - Active users (1, 7, 30 days)
   - User engagement
   - Retention cohorts

2. **Events**
   - All tracked events
   - Event count
   - Event parameters
   - User engagement per event

3. **Conversions**
   - Mark key events as conversions
   - Track conversion funnels
   - Optimize for conversions

4. **Audiences**
   - Create user segments
   - Target specific users
   - Export to marketing platforms

5. **Funnels**
   - Create custom funnels
   - Track drop-off points
   - Optimize user flows

---

### Custom Dashboard

Create custom dashboard for beta testing:

**Metrics to Display**:
- Daily active users (DAU)
- Weekly active users (WAU)
- Monthly active users (MAU)
- Retention (Day 1, Day 3, Day 7)
- Session duration
- Sessions per user
- Feature usage rates
- Conversion rates (signup, booking, payment)
- Error rates
- Crash-free users %

---

## Mixpanel Setup (Optional)

### Step 1: Create Mixpanel Account

1. Go to https://mixpanel.com
2. Sign up for free account
3. Create project: "Town Car Beta"
4. Get project token

### Step 2: Install Mixpanel SDK

**pubspec.yaml**:
```yaml
dependencies:
  mixpanel_flutter: ^2.2.0
```

### Step 3: Initialize Mixpanel

```dart
import 'package:mixpanel_flutter/mixpanel_flutter.dart';

class MixpanelService {
  static Mixpanel? _mixpanel;

  static Future<void> init(String token) async {
    _mixpanel = await Mixpanel.init(token, trackAutomaticEvents: true);
  }

  static void track(String event, {Map<String, dynamic>? properties}) {
    _mixpanel?.track(event, properties: properties);
  }

  static void identify(String userId) {
    _mixpanel?.identify(userId);
  }

  static void setUserProperties(Map<String, dynamic> properties) {
    _mixpanel?.getPeople().set(properties);
  }
}
```

---

## Best Practices

1. **Event Naming**:
   - Use snake_case: `booking_completed`
   - Be descriptive: `payment_completed` not `paid`
   - Be consistent

2. **Parameters**:
   - Include relevant context
   - Use consistent parameter names
   - Don't include PII (personally identifiable information)

3. **User Properties**:
   - Track user segments
   - Update when values change
   - Use for audience targeting

4. **Testing**:
   - Test events in debug mode
   - Verify events appear in dashboard
   - Check parameter values

5. **Privacy**:
   - Follow GDPR/CCPA guidelines
   - Allow users to opt-out
   - Don't track sensitive data
   - Anonymize where possible

---

**Last Updated**: October 30, 2025
**Version**: 1.0
