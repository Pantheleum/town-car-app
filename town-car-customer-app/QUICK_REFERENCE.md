# Town Car Customer App - Quick Reference

## How to Use BLoCs in Screens

### 1. Appointment Operations

#### Load Appointments
```dart
// In initState or button press
context.read<AppointmentBloc>().add(
  const LoadAppointments(),
);

// With filter
context.read<AppointmentBloc>().add(
  const LoadAppointments(status: 'confirmed'),
);

// Listen for result
BlocBuilder<AppointmentBloc, AppointmentState>(
  builder: (context, state) {
    if (state is AppointmentsLoaded) {
      return ListView.builder(
        itemCount: state.appointments.length,
        itemBuilder: (context, index) {
          final appointment = state.appointments[index];
          return AppointmentCard(appointment: appointment);
        },
      );
    }
    return CircularProgressIndicator();
  },
)
```

#### Check Availability
```dart
// Check slots
context.read<AppointmentBloc>().add(
  CheckAvailability(
    date: DateTime(2025, 11, 1),
    duration: 60,
  ),
);

// Display slots
BlocBuilder<AppointmentBloc, AppointmentState>(
  builder: (context, state) {
    if (state is AvailabilityLoaded) {
      return GridView.builder(
        itemCount: state.slots.length,
        itemBuilder: (context, index) {
          final slot = state.slots[index];
          return TimeSlotChip(
            time: slot.startTime,
            isAvailable: slot.isAvailable,
            onTap: () => _selectTimeSlot(slot),
          );
        },
      );
    }
    return SizedBox.shrink();
  },
)
```

#### Create Appointment
```dart
context.read<AppointmentBloc>().add(
  CreateAppointment(
    vehicleId: 'vehicle-123',
    serviceIds: ['service-1', 'service-2'],
    scheduledAt: DateTime(2025, 11, 1, 10, 0),
    notes: 'Please check brakes',
  ),
);

// Listen for success
BlocListener<AppointmentBloc, AppointmentState>(
  listener: (context, state) {
    if (state is AppointmentCreated) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Appointment booked successfully!')),
      );
      Navigator.pushNamed(
        context,
        Routes.bookingConfirmation,
        arguments: {'appointmentId': state.appointment.id},
      );
    }
  },
  child: YourBookingForm(),
)
```

#### Cancel Appointment
```dart
context.read<AppointmentBloc>().add(
  CancelAppointment(
    id: 'appointment-123',
    reason: 'Schedule conflict',
  ),
);

BlocListener<AppointmentBloc, AppointmentState>(
  listener: (context, state) {
    if (state is AppointmentCancelled) {
      Navigator.pop(context);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Appointment cancelled')),
      );
    }
  },
)
```

---

### 2. Payment Operations

#### Create Payment Intent
```dart
context.read<PaymentBloc>().add(
  CreatePaymentIntent('appointment-123'),
);

BlocListener<PaymentBloc, PaymentState>(
  listener: (context, state) {
    if (state is PaymentIntentCreated) {
      // Initialize Stripe payment sheet
      _initializePaymentSheet(state.paymentIntent.clientSecret);
    }
  },
)
```

#### Stripe Payment Sheet
```dart
Future<void> _initializePaymentSheet(String clientSecret) async {
  await Stripe.instance.initPaymentSheet(
    paymentSheetParameters: SetupPaymentSheetParameters(
      paymentIntentClientSecret: clientSecret,
      merchantDisplayName: 'Town Car',
    ),
  );

  await Stripe.instance.presentPaymentSheet();

  // Confirm with backend
  context.read<PaymentBloc>().add(
    ConfirmPayment(paymentIntentId: paymentIntentId),
  );
}

BlocListener<PaymentBloc, PaymentState>(
  listener: (context, state) {
    if (state is PaymentSuccess) {
      Navigator.pushNamed(context, Routes.paymentConfirmation);
    } else if (state is PaymentFailed) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(state.message)),
      );
    }
  },
)
```

#### Load Payment History
```dart
context.read<PaymentBloc>().add(const LoadMyPayments());

BlocBuilder<PaymentBloc, PaymentState>(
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
)
```

#### Load Receipt
```dart
context.read<PaymentBloc>().add(
  LoadReceipt('payment-123'),
);

BlocBuilder<PaymentBloc, PaymentState>(
  builder: (context, state) {
    if (state is ReceiptLoaded) {
      return ReceiptView(receipt: state.receipt);
    }
    return CircularProgressIndicator();
  },
)
```

---

### 3. Notification Operations

#### Load Notifications
```dart
// All notifications
context.read<NotificationBloc>().add(
  const LoadNotifications(),
);

// Only unread
context.read<NotificationBloc>().add(
  const LoadNotifications(isRead: false),
);

BlocBuilder<NotificationBloc, NotificationState>(
  builder: (context, state) {
    if (state is NotificationsLoaded) {
      return ListView.builder(
        itemCount: state.notifications.length,
        itemBuilder: (context, index) {
          final notification = state.notifications[index];
          return NotificationTile(
            notification: notification,
            onTap: () => _handleNotificationTap(notification),
          );
        },
      );
    }
    return CircularProgressIndicator();
  },
)
```

#### Get Unread Count
```dart
context.read<NotificationBloc>().add(
  const LoadUnreadCount(),
);

BlocBuilder<NotificationBloc, NotificationState>(
  builder: (context, state) {
    if (state is UnreadCountLoaded) {
      return Badge(
        count: state.count,
        child: Icon(Icons.notifications),
      );
    }
    return Icon(Icons.notifications);
  },
)
```

#### Mark as Read
```dart
// Single notification
context.read<NotificationBloc>().add(
  MarkNotificationAsRead('notification-123'),
);

// All notifications
context.read<NotificationBloc>().add(
  const MarkAllAsRead(),
);
```

#### Delete Notification (with swipe)
```dart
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
    padding: EdgeInsets.only(right: 20),
    child: Icon(Icons.delete, color: Colors.white),
  ),
  child: NotificationTile(notification: notification),
)
```

---

### 4. Profile Operations

#### Load Profile
```dart
context.read<ProfileBloc>().add(const LoadProfile());

BlocBuilder<ProfileBloc, ProfileState>(
  builder: (context, state) {
    if (state is ProfileLoaded) {
      return ProfileView(user: state.user);
    }
    return CircularProgressIndicator();
  },
)
```

#### Update Profile
```dart
context.read<ProfileBloc>().add(
  UpdateProfile({
    'first_name': 'John',
    'last_name': 'Doe',
    'phone_number': '+1234567890',
  }),
);

BlocListener<ProfileBloc, ProfileState>(
  listener: (context, state) {
    if (state is ProfileUpdated) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Profile updated successfully')),
      );
      Navigator.pop(context);
    }
  },
)
```

#### Upload Profile Image
```dart
// Pick image
final ImagePicker picker = ImagePicker();
final XFile? image = await picker.pickImage(
  source: ImageSource.gallery,
  maxWidth: 800,
  maxHeight: 800,
  imageQuality: 85,
);

if (image != null) {
  context.read<ProfileBloc>().add(
    UploadProfileImage(image.path),
  );
}

BlocListener<ProfileBloc, ProfileState>(
  listener: (context, state) {
    if (state is ProfileImageUploaded) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Profile image updated')),
      );
      // Reload profile
      context.read<ProfileBloc>().add(const LoadProfile());
    }
  },
)
```

#### Change Password
```dart
context.read<ProfileBloc>().add(
  ChangePassword(
    currentPassword: currentPasswordController.text,
    newPassword: newPasswordController.text,
  ),
);

BlocListener<ProfileBloc, ProfileState>(
  listener: (context, state) {
    if (state is PasswordChanged) {
      Navigator.pop(context);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Password changed successfully')),
      );
    } else if (state is ProfileError) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(state.message),
          backgroundColor: Colors.red,
        ),
      );
    }
  },
)
```

---

## Common Patterns

### BlocBuilder (for displaying data)
```dart
BlocBuilder<YourBloc, YourState>(
  builder: (context, state) {
    if (state is Loading) {
      return CircularProgressIndicator();
    }
    if (state is Loaded) {
      return YourWidget(data: state.data);
    }
    if (state is Error) {
      return ErrorWidget(message: state.message);
    }
    return SizedBox.shrink();
  },
)
```

### BlocListener (for side effects)
```dart
BlocListener<YourBloc, YourState>(
  listener: (context, state) {
    if (state is Success) {
      // Navigate, show snackbar, etc.
      Navigator.pushNamed(context, Routes.success);
    }
    if (state is Error) {
      // Show error
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(state.message)),
      );
    }
  },
  child: YourWidget(),
)
```

### BlocConsumer (both builder and listener)
```dart
BlocConsumer<YourBloc, YourState>(
  listener: (context, state) {
    if (state is Error) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(state.message)),
      );
    }
  },
  builder: (context, state) {
    if (state is Loaded) {
      return YourWidget(data: state.data);
    }
    return CircularProgressIndicator();
  },
)
```

### Pull to Refresh
```dart
RefreshIndicator(
  onRefresh: () async {
    context.read<YourBloc>().add(const RefreshData());
    // Wait for state change
    await context.read<YourBloc>().stream.firstWhere(
      (state) => state is Loaded || state is Error,
    );
  },
  child: YourListView(),
)
```

### Loading Overlay
```dart
BlocBuilder<YourBloc, YourState>(
  builder: (context, state) {
    return Stack(
      children: [
        YourContent(),
        if (state is Loading)
          Container(
            color: Colors.black.withOpacity(0.3),
            child: Center(
              child: CircularProgressIndicator(),
            ),
          ),
      ],
    );
  },
)
```

---

## Error Handling

### Using ErrorHandler
```dart
try {
  // API call
} catch (e) {
  final message = ErrorHandler.getErrorMessage(e);
  emit(YourErrorState(message));
}

// In screen
BlocListener<YourBloc, YourState>(
  listener: (context, state) {
    if (state is YourErrorState) {
      ErrorHandler.showErrorSnackBar(context, state.message);
    }
  },
)
```

### Retry Pattern
```dart
BlocBuilder<YourBloc, YourState>(
  builder: (context, state) {
    if (state is Error) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(state.message),
            SizedBox(height: 16),
            ElevatedButton(
              onPressed: () {
                context.read<YourBloc>().add(const RetryEvent());
              },
              child: Text('Retry'),
            ),
          ],
        ),
      );
    }
    return YourNormalView();
  },
)
```

---

## Navigation

### Push
```dart
Navigator.pushNamed(
  context,
  Routes.appointmentDetails,
  arguments: {'appointmentId': '123'},
);
```

### Pop with Result
```dart
Navigator.pop(context, result);
```

### Replace
```dart
Navigator.pushReplacementNamed(context, Routes.home);
```

### Clear Stack
```dart
Navigator.pushNamedAndRemoveUntil(
  context,
  Routes.home,
  (route) => false,
);
```

---

## Stripe Test Cards

- **Success:** `4242 4242 4242 4242`
- **Decline:** `4000 0000 0000 0002`
- **Insufficient Funds:** `4000 0000 0000 9995`
- **Require Authentication:** `4000 0025 0000 3155`
- **Expired:** `4000 0000 0000 0069`

**Any future expiry date and any 3-digit CVC**

---

## Date Formatting

```dart
import 'package:intl/intl.dart';

// Display date
DateFormat('MMM dd, yyyy').format(date);  // Nov 01, 2025

// Display time
DateFormat('hh:mm a').format(time);  // 10:30 AM

// Display date and time
DateFormat('MMM dd, yyyy - hh:mm a').format(dateTime);  // Nov 01, 2025 - 10:30 AM

// API format
date.toIso8601String();  // 2025-11-01T10:30:00.000Z
```

---

## Form Validation

```dart
final _formKey = GlobalKey<FormState>();

Form(
  key: _formKey,
  child: Column(
    children: [
      TextFormField(
        validator: (value) {
          if (value == null || value.isEmpty) {
            return 'This field is required';
          }
          return null;
        },
      ),
      ElevatedButton(
        onPressed: () {
          if (_formKey.currentState!.validate()) {
            // Submit form
          }
        },
        child: Text('Submit'),
      ),
    ],
  ),
)
```

---

## Image Picker

```dart
import 'package:image_picker/image_picker.dart';

final ImagePicker _picker = ImagePicker();

// From gallery
final XFile? image = await _picker.pickImage(
  source: ImageSource.gallery,
  maxWidth: 800,
  maxHeight: 800,
  imageQuality: 85,
);

// From camera
final XFile? photo = await _picker.pickImage(
  source: ImageSource.camera,
);

if (image != null) {
  // Use image.path
  File imageFile = File(image.path);
}
```

---

## Useful Widgets

### Empty State
```dart
Center(
  child: Column(
    mainAxisAlignment: MainAxisAlignment.center,
    children: [
      Icon(Icons.inbox, size: 64, color: Colors.grey),
      SizedBox(height: 16),
      Text('No items found'),
      SizedBox(height: 8),
      ElevatedButton(
        onPressed: () {},
        child: Text('Add Item'),
      ),
    ],
  ),
)
```

### Status Badge
```dart
Container(
  padding: EdgeInsets.symmetric(horizontal: 8, vertical: 4),
  decoration: BoxDecoration(
    color: Colors.green.withOpacity(0.2),
    borderRadius: BorderRadius.circular(12),
  ),
  child: Text(
    'COMPLETED',
    style: TextStyle(
      color: Colors.green,
      fontSize: 10,
      fontWeight: FontWeight.bold,
    ),
  ),
)
```

### Card with Shadow
```dart
Card(
  elevation: 2,
  shape: RoundedRectangleBorder(
    borderRadius: BorderRadius.circular(12),
  ),
  child: Padding(
    padding: EdgeInsets.all(16),
    child: YourContent(),
  ),
)
```

---

## Debug Tips

### Print State Changes
```dart
BlocObserver for debugging:

class SimpleBlocObserver extends BlocObserver {
  @override
  void onChange(BlocBase bloc, Change change) {
    super.onChange(bloc, change);
    print('${bloc.runtimeType} $change');
  }

  @override
  void onError(BlocBase bloc, Object error, StackTrace stackTrace) {
    print('${bloc.runtimeType} $error $stackTrace');
    super.onError(bloc, error, stackTrace);
  }
}

// In main.dart
void main() {
  Bloc.observer = SimpleBlocObserver();
  runApp(MyApp());
}
```

### API Debugging
```dart
// Add to Dio interceptor
onRequest: (options, handler) {
  print('REQUEST[${options.method}] => PATH: ${options.path}');
  print('DATA: ${options.data}');
  return handler.next(options);
},
onResponse: (response, handler) {
  print('RESPONSE[${response.statusCode}] => DATA: ${response.data}');
  return handler.next(response);
},
```

---

## Quick Commands

### Run app
```bash
flutter run
```

### Build APK
```bash
flutter build apk --release
```

### Build iOS
```bash
flutter build ios --release
```

### Clean
```bash
flutter clean
flutter pub get
```

### Generate code
```bash
flutter pub run build_runner build --delete-conflicting-outputs
```

---

This quick reference should help you implement features faster. For detailed explanations, refer to `CUSTOMER_APP_COMPLETE.md`.
