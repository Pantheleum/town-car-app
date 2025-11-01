# Crash Reporting Setup Guide - Town Car

## Firebase Crashlytics Setup

### iOS Setup

**1. Add Firebase Crashlytics to pubspec.yaml**:
```yaml
dependencies:
  firebase_crashlytics: ^3.4.0
```

**2. Initialize in main.dart**:
```dart
import 'package:firebase_crashlytics/firebase_crashlytics.dart';
import 'package:flutter/foundation.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();

  // Pass all uncaught errors to Crashlytics
  FlutterError.onError = FirebaseCrashlytics.instance.recordFlutterFatalError;

  // Pass all uncaught asynchronous errors to Crashlytics
  PlatformDispatcher.instance.onError = (error, stack) {
    FirebaseCrashlytics.instance.recordError(error, stack, fatal: true);
    return true;
  };

  runApp(MyApp());
}
```

**3. Log Custom Errors**:
```dart
try {
  // Your code
} catch (e, stack) {
  await FirebaseCrashlytics.instance.recordError(e, stack);
}
```

**4. Set User Identifiers**:
```dart
await FirebaseCrashlytics.instance.setUserIdentifier(userId);
await FirebaseCrashlytics.instance.setCustomKey('user_type', 'customer');
```

**5. Add Custom Logs**:
```dart
FirebaseCrashlytics.instance.log('User tapped booking button');
```

---

## Sentry Setup (Already Configured)

### Verify Configuration

**pubspec.yaml**:
```yaml
dependencies:
  sentry_flutter: ^7.14.0
```

**main.dart**:
```dart
import 'package:sentry_flutter/sentry_flutter.dart';

Future<void> main() async {
  await SentryFlutter.init(
    (options) {
      options.dsn = 'YOUR_SENTRY_DSN';
      options.tracesSampleRate = 1.0;
      options.environment = 'beta';
    },
    appRunner: () => runApp(MyApp()),
  );
}
```

**Custom Error Logging**:
```dart
try {
  // Your code
} catch (error, stackTrace) {
  await Sentry.captureException(
    error,
    stackTrace: stackTrace,
  );
}
```

---

## Key Metrics to Monitor

- Crash-free users percentage
- Most common crashes
- Affected devices and OS versions
- Crash trends over time
- Non-fatal errors
- Custom logged issues

**Target**: 99%+ crash-free rate before launch

---

**Last Updated**: October 30, 2025
