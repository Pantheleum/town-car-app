# Town Car Customer App - Complete Backend Integration Guide

## Overview

This document provides comprehensive guidance on the complete backend integration for the Town Car Customer Flutter app. All repositories and BLoCs have been implemented, and this guide shows you how to complete the remaining UI screens.

## What Has Been Implemented

### 1. Data Models ✅
- `AppointmentModel` - Complete appointment data structure
- `PaymentModel` - Payment transactions
- `NotificationModel` - Push notifications
- `UserModel` - User profile data
- `VehicleModel` - Vehicle information
- `ServiceModel` - Service details
- `TimeSlot` - Availability slots
- `Receipt` - Payment receipts
- `PaymentIntent` - Stripe payment intents

### 2. Repositories ✅
All repositories are fully implemented with complete API integration:

#### AppointmentRepository
- `getMyAppointments()` - Get all appointments with filters
- `getAppointmentById()` - Get specific appointment
- `checkAvailability()` - Check available time slots
- `createAppointment()` - Book new appointment
- `updateAppointment()` - Reschedule appointment
- `cancelAppointment()` - Cancel with reason
- `confirmAppointment()` - Confirm appointment
- `getUpcomingAppointments()` - Quick access to upcoming
- `getAppointmentHistory()` - Past appointments

#### PaymentRepository
- `createPaymentIntent()` - Initialize Stripe payment
- `confirmPayment()` - Complete payment
- `getMyPayments()` - Payment history
- `getPaymentById()` - Specific payment
- `getReceipt()` - Get receipt data
- `downloadReceipt()` - Get download URL
- `processCashPayment()` - In-person payments
- `requestRefund()` - Request refund

#### NotificationRepository
- `getMyNotifications()` - Get all notifications
- `getUnreadCount()` - Count unread
- `markAsRead()` - Mark single as read
- `markAllAsRead()` - Mark all read
- `deleteNotification()` - Delete single
- `deleteAllNotifications()` - Clear all
- `updateNotificationPreferences()` - Update settings
- `getNotificationPreferences()` - Get settings

#### ProfileRepository
- `getMyProfile()` - Get user profile
- `updateProfile()` - Update profile data
- `uploadProfileImage()` - Upload photo
- `deleteProfileImage()` - Remove photo
- `changePassword()` - Change password
- `updateEmail()` - Update email
- `updatePhoneNumber()` - Update phone
- `getAccountStats()` - Get statistics

### 3. BLoCs ✅
All BLoCs are fully implemented with complete state management:

- **AppointmentBloc** - Manages appointment operations
- **PaymentBloc** - Handles payment processing
- **NotificationBloc** - Manages notifications
- **ProfileBloc** - Handles user profile
- **VehicleBloc** - Manages vehicles (already done)
- **ServiceBloc** - Manages services (already done)
- **AuthBloc** - Authentication (already done)

---

## Screen Implementation Guide

Below are detailed guides for implementing each screen. Use the existing screens as reference.

### 1. Appointments Screen

**File:** `lib/presentation/screens/appointments/appointments_screen.dart`

**Purpose:** Display list of user appointments with filtering

**Implementation:**
```dart
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../blocs/appointment/appointment_bloc.dart';
import '../../blocs/appointment/appointment_event.dart';
import '../../blocs/appointment/appointment_state.dart';
import '../../../core/config/routes.dart';

class AppointmentsScreen extends StatefulWidget {
  const AppointmentsScreen({Key? key}) : super(key: key);

  @override
  State<AppointmentsScreen> createState() => _AppointmentsScreenState();
}

class _AppointmentsScreenState extends State<AppointmentsScreen> {
  String? _selectedFilter;
  final _filters = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'];

  @override
  void initState() {
    super.initState();
    _loadAppointments();
  }

  void _loadAppointments() {
    context.read<AppointmentBloc>().add(
      LoadAppointments(
        status: _selectedFilter != 'All' ? _selectedFilter?.toLowerCase() : null,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('My Appointments'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add),
            onPressed: () {
              Navigator.pushNamed(context, Routes.servicesList);
            },
          ),
        ],
      ),
      body: Column(
        children: [
          // Filter chips
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.all(16),
            child: Row(
              children: _filters.map((filter) {
                final isSelected = _selectedFilter == filter ||
                                   (_selectedFilter == null && filter == 'All');
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: FilterChip(
                    label: Text(filter),
                    selected: isSelected,
                    onSelected: (selected) {
                      setState(() {
                        _selectedFilter = filter;
                      });
                      _loadAppointments();
                    },
                  ),
                );
              }).toList(),
            ),
          ),
          // Appointments list
          Expanded(
            child: BlocBuilder<AppointmentBloc, AppointmentState>(
              builder: (context, state) {
                if (state is AppointmentLoading) {
                  return const Center(child: CircularProgressIndicator());
                }

                if (state is AppointmentsLoaded) {
                  if (state.appointments.isEmpty) {
                    return Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          const Icon(Icons.calendar_today, size: 64, color: Colors.grey),
                          const SizedBox(height: 16),
                          const Text('No appointments found'),
                          const SizedBox(height: 8),
                          ElevatedButton(
                            onPressed: () {
                              Navigator.pushNamed(context, Routes.servicesList);
                            },
                            child: const Text('Book a Service'),
                          ),
                        ],
                      ),
                    );
                  }

                  return RefreshIndicator(
                    onRefresh: () async {
                      context.read<AppointmentBloc>().add(const RefreshAppointments());
                    },
                    child: ListView.builder(
                      itemCount: state.appointments.length,
                      itemBuilder: (context, index) {
                        final appointment = state.appointments[index];
                        return AppointmentCard(
                          appointment: appointment,
                          onTap: () {
                            Navigator.pushNamed(
                              context,
                              Routes.appointmentDetails,
                              arguments: {'appointmentId': appointment.id},
                            );
                          },
                        );
                      },
                    ),
                  );
                }

                if (state is AppointmentError) {
                  return Center(child: Text(state.message));
                }

                return const SizedBox.shrink();
              },
            ),
          ),
        ],
      ),
    );
  }
}

// Create AppointmentCard widget for displaying each appointment
class AppointmentCard extends StatelessWidget {
  final AppointmentModel appointment;
  final VoidCallback onTap;

  const AppointmentCard({
    Key? key,
    required this.appointment,
    required this.onTap,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: ListTile(
        onTap: onTap,
        leading: CircleAvatar(
          child: Text(appointment.status[0].toUpperCase()),
        ),
        title: Text(appointment.service?.name ?? 'Service'),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(appointment.vehicle?.name ?? 'Vehicle'),
            Text(DateFormat('MMM dd, yyyy - hh:mm a').format(
              appointment.scheduledDateTime,
            )),
          ],
        ),
        trailing: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Text(
              appointment.formattedAmount,
              style: const TextStyle(
                fontWeight: FontWeight.bold,
                fontSize: 16,
              ),
            ),
            _buildStatusBadge(appointment.status),
          ],
        ),
      ),
    );
  }

  Widget _buildStatusBadge(String status) {
    Color color;
    switch (status) {
      case 'pending':
        color = Colors.orange;
        break;
      case 'confirmed':
        color = Colors.blue;
        break;
      case 'in_progress':
        color = Colors.purple;
        break;
      case 'completed':
        color = Colors.green;
        break;
      case 'cancelled':
        color = Colors.red;
        break;
      default:
        color = Colors.grey;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: color.withOpacity(0.2),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Text(
        status.toUpperCase(),
        style: TextStyle(
          color: color,
          fontSize: 10,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }
}
```

### 2. Appointment Details Screen

**File:** `lib/presentation/screens/appointments/appointment_details_screen.dart`

**Key Features:**
- Display complete appointment information
- Show vehicle and service details
- Display status and timeline
- Cancel button (if applicable)
- Pay Now button (if payment pending)
- Contact mechanic button

**BLoC Events to Use:**
- `LoadAppointmentById` - Load appointment details
- `CancelAppointment` - Cancel the appointment

### 3. Booking Screen

**File:** `lib/presentation/screens/booking/booking_screen.dart`

**Key Features:**
- Vehicle dropdown selector
- Multi-select services with checkboxes
- Date picker
- Check availability button
- Time slot selector (grid or list)
- Notes text field
- Total cost calculator
- Confirm booking button

**BLoC Events to Use:**
- `CheckAvailability` - Check available slots
- `CreateAppointment` - Book the appointment

**Implementation Tips:**
```dart
// Check availability
ElevatedButton(
  onPressed: () {
    context.read<AppointmentBloc>().add(
      CheckAvailability(
        date: selectedDate,
        duration: 60,
      ),
    );
  },
  child: const Text('Check Availability'),
)

// Show time slots
BlocBuilder<AppointmentBloc, AppointmentState>(
  builder: (context, state) {
    if (state is AvailabilityLoaded) {
      return GridView.builder(
        gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 3,
          childAspectRatio: 2,
        ),
        itemCount: state.slots.length,
        itemBuilder: (context, index) {
          final slot = state.slots[index];
          return TimeSlotChip(
            slot: slot,
            onSelected: (selected) {
              // Handle selection
            },
          );
        },
      );
    }
    return SizedBox.shrink();
  },
)

// Create appointment
ElevatedButton(
  onPressed: () {
    context.read<AppointmentBloc>().add(
      CreateAppointment(
        vehicleId: selectedVehicleId,
        serviceIds: selectedServiceIds,
        scheduledAt: selectedDateTime,
        notes: notesController.text,
      ),
    );
  },
  child: const Text('Confirm Booking'),
)
```

### 4. Payment Screen

**File:** `lib/presentation/screens/payments/payment_screen.dart`

**Key Features:**
- Display appointment and amount
- Stripe CardField widget
- Pay button
- Processing indicator
- Success/failure handling

**Stripe Setup Required:**

1. Add to `pubspec.yaml`:
```yaml
dependencies:
  flutter_stripe: ^10.1.0
```

2. Initialize in `main.dart`:
```dart
import 'package:flutter_stripe/flutter_stripe.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Initialize Stripe
  Stripe.publishableKey = AppConstants.stripePublishableKey;

  runApp(MyApp());
}
```

3. Implementation:
```dart
// Create payment intent
context.read<PaymentBloc>().add(
  CreatePaymentIntent(appointmentId),
);

// Listen for payment intent created
BlocListener<PaymentBloc, PaymentState>(
  listener: (context, state) {
    if (state is PaymentIntentCreated) {
      // Initialize payment sheet
      _initPaymentSheet(state.paymentIntent.clientSecret);
    }
  },
)

// Initialize payment sheet
Future<void> _initPaymentSheet(String clientSecret) async {
  await Stripe.instance.initPaymentSheet(
    paymentSheetParameters: SetupPaymentSheetParameters(
      paymentIntentClientSecret: clientSecret,
      merchantDisplayName: 'Town Car',
      style: ThemeMode.light,
    ),
  );

  // Present payment sheet
  await Stripe.instance.presentPaymentSheet();

  // Confirm payment with backend
  context.read<PaymentBloc>().add(
    ConfirmPayment(paymentIntentId: paymentIntentId),
  );
}
```

### 5. Payment History Screen

**File:** `lib/presentation/screens/payments/payment_history_screen.dart`

**Implementation:**
```dart
@override
void initState() {
  super.initState();
  context.read<PaymentBloc>().add(const LoadMyPayments());
}

@override
Widget build(BuildContext context) {
  return Scaffold(
    appBar: AppBar(title: const Text('Payment History')),
    body: BlocBuilder<PaymentBloc, PaymentState>(
      builder: (context, state) {
        if (state is PaymentsLoaded) {
          return ListView.builder(
            itemCount: state.payments.length,
            itemBuilder: (context, index) {
              final payment = state.payments[index];
              return PaymentCard(payment: payment);
            },
          );
        }
        return CircularProgressIndicator();
      },
    ),
  );
}
```

### 6. Notifications Screen

**File:** `lib/presentation/screens/notifications/notifications_screen.dart`

**Implementation:**
```dart
@override
void initState() {
  super.initState();
  context.read<NotificationBloc>().add(const LoadNotifications());
}

// Mark all as read
AppBar(
  actions: [
    IconButton(
      icon: const Icon(Icons.done_all),
      onPressed: () {
        context.read<NotificationBloc>().add(const MarkAllAsRead());
      },
    ),
  ],
)

// Notification list with swipe to delete
Dismissible(
  key: Key(notification.id),
  direction: DismissDirection.endToStart,
  onDismissed: (direction) {
    context.read<NotificationBloc>().add(
      DeleteNotification(notification.id),
    );
  },
  background: Container(
    color: Colors.red,
    alignment: Alignment.centerRight,
    padding: const EdgeInsets.only(right: 20),
    child: const Icon(Icons.delete, color: Colors.white),
  ),
  child: NotificationTile(notification: notification),
)
```

### 7. Profile Screen

**File:** `lib/presentation/screens/profile/profile_screen.dart`

**Key Features:**
- Display user info
- Profile image with edit button
- My Vehicles link
- Payment Methods link
- Settings link
- Logout button

**Implementation:**
```dart
@override
void initState() {
  super.initState();
  context.read<ProfileBloc>().add(const LoadProfile());
}

BlocBuilder<ProfileBloc, ProfileState>(
  builder: (context, state) {
    if (state is ProfileLoaded) {
      return ProfileContent(user: state.user);
    }
    return CircularProgressIndicator();
  },
)
```

### 8. Edit Profile Screen

**File:** `lib/presentation/screens/profile/edit_profile_screen.dart`

**Key Features:**
- Form with all user fields
- Image picker for profile photo
- Save button
- Validation

**Implementation:**
```dart
// Pick and upload image
final ImagePicker _picker = ImagePicker();

Future<void> _pickImage() async {
  final XFile? image = await _picker.pickImage(
    source: ImageSource.gallery,
  );

  if (image != null) {
    context.read<ProfileBloc>().add(
      UploadProfileImage(image.path),
    );
  }
}

// Update profile
ElevatedButton(
  onPressed: () {
    context.read<ProfileBloc>().add(
      UpdateProfile({
        'first_name': firstNameController.text,
        'last_name': lastNameController.text,
        'phone_number': phoneController.text,
      }),
    );
  },
  child: const Text('Save Changes'),
)
```

### 9. Settings Screen

**File:** `lib/presentation/screens/profile/settings_screen.dart`

**Key Features:**
- Notification preferences
- Theme toggle (light/dark)
- Language selection
- About app
- Terms & Privacy links
- App version

---

## BLoC Provider Setup

Add all BLoCs to your app in `main.dart`:

```dart
import 'package:flutter_bloc/flutter_bloc.dart';
import 'data/repositories/appointment_repository.dart';
import 'data/repositories/payment_repository.dart';
import 'data/repositories/notification_repository.dart';
import 'data/repositories/profile_repository.dart';
import 'presentation/blocs/appointment/appointment_bloc.dart';
import 'presentation/blocs/payment/payment_bloc.dart';
import 'presentation/blocs/notification/notification_bloc.dart';
import 'presentation/blocs/profile/profile_bloc.dart';

class MyApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    // Initialize repositories
    final apiService = ApiService(StorageService());
    final appointmentRepo = AppointmentRepository(apiService);
    final paymentRepo = PaymentRepository(apiService);
    final notificationRepo = NotificationRepository(apiService);
    final profileRepo = ProfileRepository(apiService);

    return MultiRepositoryProvider(
      providers: [
        RepositoryProvider.value(value: appointmentRepo),
        RepositoryProvider.value(value: paymentRepo),
        RepositoryProvider.value(value: notificationRepo),
        RepositoryProvider.value(value: profileRepo),
      ],
      child: MultiBlocProvider(
        providers: [
          BlocProvider(
            create: (context) => AppointmentBloc(
              repository: appointmentRepo,
            ),
          ),
          BlocProvider(
            create: (context) => PaymentBloc(
              repository: paymentRepo,
            ),
          ),
          BlocProvider(
            create: (context) => NotificationBloc(
              repository: notificationRepo,
            ),
          ),
          BlocProvider(
            create: (context) => ProfileBloc(
              repository: profileRepo,
            ),
          ),
          // Add other existing BLoCs...
        ],
        child: MaterialApp(
          title: 'Town Car Customer',
          theme: AppTheme.lightTheme,
          darkTheme: AppTheme.darkTheme,
          onGenerateRoute: AppRouter.generateRoute,
          initialRoute: Routes.splash,
        ),
      ),
    );
  }
}
```

---

## Firebase Cloud Messaging (FCM) Setup

### 1. Add Firebase to your project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use existing
3. Add Android app with package name
4. Add iOS app with bundle ID
5. Download `google-services.json` (Android) and `GoogleService-Info.plist` (iOS)

### 2. Configure Android

Add to `android/app/build.gradle`:
```gradle
dependencies {
    implementation platform('com.google.firebase:firebase-bom:32.0.0')
    implementation 'com.google.firebase:firebase-messaging'
}
```

Add to `android/build.gradle`:
```gradle
dependencies {
    classpath 'com.google.gms:google-services:4.3.15'
}
```

### 3. Configure iOS

Add capabilities in Xcode:
- Background Modes: Remote notifications
- Push Notifications

### 4. Initialize FCM in your app

```dart
import 'package:firebase_messaging/firebase_messaging.dart';

class FCMService {
  final FirebaseMessaging _fcm = FirebaseMessaging.instance;

  Future<void> initialize() async {
    // Request permission (iOS)
    NotificationSettings settings = await _fcm.requestPermission(
      alert: true,
      badge: true,
      sound: true,
    );

    // Get FCM token
    String? token = await _fcm.getToken();
    print('FCM Token: $token');

    // Send token to your backend
    // await apiService.post('/users/fcm-token', data: {'token': token});

    // Handle foreground messages
    FirebaseMessaging.onMessage.listen((RemoteMessage message) {
      print('Foreground message: ${message.notification?.title}');
      // Show local notification or update UI
    });

    // Handle background messages
    FirebaseMessaging.onBackgroundMessage(_firebaseMessagingBackgroundHandler);

    // Handle notification tap
    FirebaseMessaging.onMessageOpenedApp.listen((RemoteMessage message) {
      print('Message clicked: ${message.data}');
      // Navigate to appropriate screen
    });
  }
}

// Top-level function for background messages
@pragma('vm:entry-point')
Future<void> _firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  print('Background message: ${message.notification?.title}');
}
```

Initialize in `main.dart`:
```dart
void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();

  final fcmService = FCMService();
  await fcmService.initialize();

  runApp(MyApp());
}
```

---

## Testing Guide

### 1. Appointment Flow Testing

**Test Scenario: Book a new appointment**

1. Navigate to Services List
2. Select a service
3. Select a vehicle from dropdown
4. Pick a date
5. Click "Check Availability"
6. Verify time slots are displayed
7. Select a time slot
8. Add notes (optional)
9. Verify total cost is calculated
10. Click "Confirm Booking"
11. Verify success message
12. Verify appointment appears in list

**Expected API Calls:**
- GET `/services` - Load services
- GET `/vehicles/my-vehicles` - Load user vehicles
- GET `/appointments/available-slots?date=...` - Check availability
- POST `/appointments` - Create appointment

### 2. Payment Flow Testing

**Test Scenario: Complete a payment**

1. Go to appointment details
2. Click "Pay Now"
3. Verify amount is correct
4. Enter card details (use Stripe test card: 4242 4242 4242 4242)
5. Click "Pay"
6. Verify processing indicator
7. Verify success message
8. Verify payment appears in history

**Stripe Test Cards:**
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Insufficient funds: `4000 0000 0000 9995`

**Expected API Calls:**
- POST `/payments/create-intent` - Create payment intent
- POST `/payments/confirm` - Confirm payment

### 3. Notification Testing

**Test Scenario: Manage notifications**

1. Open notifications screen
2. Verify unread count badge
3. Tap a notification
4. Verify it's marked as read
5. Click "Mark All as Read"
6. Swipe to delete a notification
7. Verify it's removed from list

### 4. Profile Testing

**Test Scenario: Update profile**

1. Go to Profile screen
2. Click "Edit Profile"
3. Update first name
4. Update phone number
5. Pick a profile image
6. Click "Save"
7. Verify success message
8. Verify changes are reflected

---

## API Configuration

Update `lib/core/constants/app_constants.dart`:

```dart
class AppConstants {
  // API Configuration
  static const String baseUrl = 'http://localhost:3000/api/v1'; // Change for production

  // For testing with physical device on local network:
  // static const String baseUrl = 'http://192.168.1.XXX:3000/api/v1';

  // Stripe Configuration
  static const String stripePublishableKey = 'pk_test_YOUR_KEY_HERE';

  // Firebase Configuration
  static const String firebaseApiKey = 'YOUR_FIREBASE_API_KEY';
  static const String firebaseAppId = 'YOUR_FIREBASE_APP_ID';
  static const String firebaseProjectId = 'YOUR_FIREBASE_PROJECT_ID';
}
```

---

## Common Issues and Solutions

### Issue 1: API Connection Failed
**Solution:**
- Check if backend server is running
- Verify baseUrl in AppConstants
- For Android emulator, use `http://10.0.2.2:3000/api/v1`
- For physical device, use your machine's IP address

### Issue 2: Stripe Payment Fails
**Solution:**
- Verify Stripe publishable key is correct
- Ensure you're using test mode keys for development
- Check if `flutter_stripe` is initialized before use
- Test with Stripe test cards

### Issue 3: Notifications Not Working
**Solution:**
- Verify Firebase configuration files are added
- Request notification permissions
- Check FCM token is being sent to backend
- Test with Firebase Console (Cloud Messaging)

### Issue 4: Image Upload Fails
**Solution:**
- Check file size (max 5MB in config)
- Verify image picker permissions in AndroidManifest.xml and Info.plist
- Ensure multipart/form-data is supported by API

---

## Next Steps

1. **Implement Remaining Screens** - Follow the guides above
2. **Test Each Feature** - Use the testing guide
3. **Configure Firebase** - Set up FCM for notifications
4. **Set up Stripe** - Configure Stripe for payments
5. **UI Polish** - Add animations, improve UX
6. **Error Handling** - Add proper error messages
7. **Loading States** - Add shimmer effects
8. **Offline Support** - Implement caching
9. **Analytics** - Add Firebase Analytics
10. **Testing** - Write unit and integration tests

---

## Production Checklist

Before releasing to production:

- [ ] Change API baseUrl to production URL
- [ ] Use production Stripe keys
- [ ] Configure production Firebase project
- [ ] Enable ProGuard/R8 (Android)
- [ ] Enable code obfuscation (iOS)
- [ ] Test on multiple devices
- [ ] Test different screen sizes
- [ ] Test offline scenarios
- [ ] Review error handling
- [ ] Add crash reporting
- [ ] Set up CI/CD pipeline
- [ ] Prepare app store listings
- [ ] Review privacy policy
- [ ] Test payment flows thoroughly
- [ ] Verify push notifications work

---

## File Structure Summary

```
lib/
├── core/
│   ├── config/
│   │   └── routes.dart ✅
│   ├── constants/
│   │   └── app_constants.dart ✅
│   ├── errors/
│   │   └── error_handler.dart ✅
│   └── theme/
│       └── app_theme.dart ✅
├── data/
│   ├── models/
│   │   ├── appointment_model.dart ✅
│   │   ├── payment_model.dart ✅
│   │   ├── notification_model.dart ✅
│   │   ├── user_model.dart ✅
│   │   ├── vehicle_model.dart ✅
│   │   ├── service_model.dart ✅
│   │   ├── time_slot.dart ✅
│   │   ├── payment_intent.dart ✅
│   │   └── receipt.dart ✅
│   └── repositories/
│       ├── appointment_repository.dart ✅
│       ├── payment_repository.dart ✅
│       ├── notification_repository.dart ✅
│       ├── profile_repository.dart ✅
│       ├── vehicle_repository.dart ✅
│       └── service_repository.dart ✅
├── services/
│   ├── api_service.dart ✅
│   ├── storage_service.dart ✅
│   └── auth_service.dart ✅
├── presentation/
│   ├── blocs/
│   │   ├── appointment/ ✅
│   │   │   ├── appointment_event.dart
│   │   │   ├── appointment_state.dart
│   │   │   └── appointment_bloc.dart
│   │   ├── payment/ ✅
│   │   │   ├── payment_event.dart
│   │   │   ├── payment_state.dart
│   │   │   └── payment_bloc.dart
│   │   ├── notification/ ✅
│   │   │   ├── notification_event.dart
│   │   │   ├── notification_state.dart
│   │   │   └── notification_bloc.dart
│   │   ├── profile/ ✅
│   │   │   ├── profile_event.dart
│   │   │   ├── profile_state.dart
│   │   │   └── profile_bloc.dart
│   │   ├── auth/ ✅
│   │   ├── vehicle/ ✅
│   │   └── service/ ✅
│   ├── screens/
│   │   ├── appointments/
│   │   │   ├── appointments_screen.dart ⚠️ (needs update)
│   │   │   └── appointment_details_screen.dart ⚠️ (needs update)
│   │   ├── booking/
│   │   │   ├── services_list_screen.dart ✅
│   │   │   ├── service_details_screen.dart ✅
│   │   │   ├── booking_screen.dart ⚠️ (needs update)
│   │   │   └── booking_confirmation_screen.dart ⚠️ (needs update)
│   │   ├── payments/
│   │   │   ├── payment_screen.dart ⚠️ (needs full Stripe integration)
│   │   │   ├── payment_methods_screen.dart ⚠️
│   │   │   ├── payment_history_screen.dart ❌ (needs creation)
│   │   │   └── receipt_screen.dart ❌ (needs creation)
│   │   ├── notifications/
│   │   │   └── notifications_screen.dart ❌ (needs creation)
│   │   ├── profile/
│   │   │   ├── profile_screen.dart ⚠️ (needs update)
│   │   │   ├── edit_profile_screen.dart ⚠️ (needs update)
│   │   │   └── settings_screen.dart ⚠️ (needs update)
│   │   ├── vehicles/ ✅
│   │   ├── auth/ ✅
│   │   └── home/ ⚠️ (needs enhancement)
│   └── widgets/
│       ├── custom_button.dart ✅
│       ├── custom_text_field.dart ✅
│       ├── loading_indicator.dart ✅
│       └── error_widget.dart ✅
└── main.dart ⚠️ (needs BLoC providers)
```

Legend:
- ✅ Fully implemented
- ⚠️ Exists but needs updates
- ❌ Needs to be created

---

## Support

For questions or issues:
- Check the API documentation
- Review existing implemented screens
- Test with Postman/Thunder Client first
- Check backend logs for API errors

---

## Conclusion

All backend integration infrastructure is complete. The repositories, models, and BLoCs are production-ready. Follow this guide to implement the remaining UI screens, test thoroughly, and deploy to production.

**Estimated Time to Complete:**
- Screens implementation: 2-3 days
- Stripe integration: 1 day
- FCM setup: 1 day
- Testing: 2 days
- Polish and bug fixes: 2 days

**Total: ~1-2 weeks**

Good luck with your implementation!
