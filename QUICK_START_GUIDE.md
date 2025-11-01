# Quick Start Guide - Town Car Mobile Apps

Get the Town Car mobile apps up and running with the backend in 5 minutes!

---

## Prerequisites

- Flutter SDK installed (3.0.0 or higher)
- Backend API running on `http://localhost:3000`
- iOS Simulator, Android Emulator, or physical device

---

## Quick Start (Customer App)

### 1. Start Backend API

```bash
cd backend
npm install
npm run dev
```

Verify backend is running:
```bash
curl http://localhost:3000/api/v1/health
```

### 2. Configure API URL

**For iOS Simulator:**
- Already configured! Skip to step 3.

**For Android Emulator:**
Edit `town-car-customer-app/lib/core/constants/app_constants.dart`:
```dart
static const String baseUrl = 'http://10.0.2.2:3000/api/v1';
```

**For Physical Device:**
Find your computer's IP address and edit:
```dart
static const String baseUrl = 'http://YOUR_IP:3000/api/v1';
// Example: 'http://192.168.1.100:3000/api/v1'
```

### 3. Install Dependencies

```bash
cd town-car-customer-app
flutter pub get
```

### 4. Run the App

```bash
flutter run
```

### 5. Test the Integration

1. **Register a new account** or **login** with existing credentials
2. **Add a vehicle:**
   - Navigate to Vehicles screen
   - Tap the + button
   - Fill in vehicle details
   - Submit
3. **Browse services:**
   - Navigate to Services screen
   - Search or filter services
   - View service details

---

## Troubleshooting

### "No internet connection" error

**Android Emulator:**
```dart
// Change baseUrl to:
static const String baseUrl = 'http://10.0.2.2:3000/api/v1';
```

**Physical Device:**
```dart
// Use your computer's local IP:
static const String baseUrl = 'http://192.168.1.100:3000/api/v1';
```

Find your IP:
- Windows: `ipconfig`
- Mac/Linux: `ifconfig` or `ip addr`

---

## What's Working

### Customer App
- User registration and login
- Vehicle management (add, edit, delete)
- Service browsing, search, and filtering
- Token-based authentication
- Auto token refresh

### Coming in Phase 2
- Appointment booking
- Payment processing
- Push notifications

---

Happy coding!
