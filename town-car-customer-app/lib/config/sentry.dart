import 'package:flutter/foundation.dart';
import 'package:sentry_flutter/sentry_flutter.dart';

/// Sentry Configuration for Customer App
class SentryConfig {
  /// Initialize Sentry for error tracking
  static Future<void> init() async {
    // Only initialize in production or if explicitly enabled
    if (!kReleaseMode && !_isEnabled) {
      debugPrint('Sentry: Disabled (debug mode)');
      return;
    }

    final dsn = const String.fromEnvironment(
      'SENTRY_DSN',
      defaultValue: '',
    );

    if (dsn.isEmpty) {
      debugPrint('Sentry: DSN not configured, error tracking disabled');
      return;
    }

    await SentryFlutter.init(
      (options) {
        options.dsn = dsn;
        options.environment = _environment;

        // Performance monitoring
        options.tracesSampleRate = _tracesSampleRate;

        // Release tracking
        options.release = 'towncar-customer@$_appVersion';
        options.dist = _buildNumber;

        // Debug options
        options.debug = kDebugMode;

        // Attach screenshots on errors
        options.attachScreenshot = true;
        options.screenshotQuality = SentryScreenshotQuality.medium;

        // Attach view hierarchy
        options.attachViewHierarchy = true;

        // Before send callback - filter sensitive data
        options.beforeSend = (event, {hint}) {
          return _filterSensitiveData(event);
        };

        // Before breadcrumb callback
        options.beforeBreadcrumb = (breadcrumb, {hint}) {
          return _filterBreadcrumb(breadcrumb);
        };
      },
    );

    debugPrint('Sentry: Initialized successfully');
    debugPrint('  Environment: $_environment');
    debugPrint('  Sample Rate: $_tracesSampleRate');
  }

  /// Filter sensitive data from error events
  static SentryEvent? _filterSensitiveData(SentryEvent event) {
    // Remove sensitive data from request
    if (event.request != null) {
      final filteredHeaders = Map<String, String>.from(
        event.request!.headers ?? {},
      );

      // Remove sensitive headers
      filteredHeaders.remove('authorization');
      filteredHeaders.remove('cookie');
      filteredHeaders.remove('x-api-key');

      event = event.copyWith(
        request: event.request!.copyWith(
          headers: filteredHeaders,
        ),
      );
    }

    // Filter user data
    if (event.user != null) {
      final user = event.user!;
      event = event.copyWith(
        user: SentryUser(
          id: user.id,
          email: user.email != null ? _maskEmail(user.email!) : null,
        ),
      );
    }

    // Remove sensitive data from extra
    if (event.extra != null) {
      final filteredExtra = Map<String, dynamic>.from(event.extra!);
      final sensitiveKeys = [
        'password',
        'token',
        'secret',
        'apiKey',
        'creditCard',
        'ssn',
      ];

      for (final key in sensitiveKeys) {
        filteredExtra.remove(key);
      }

      event = event.copyWith(extra: filteredExtra);
    }

    return event;
  }

  /// Filter breadcrumbs
  static Breadcrumb? _filterBreadcrumb(Breadcrumb breadcrumb) {
    // Don't log navigation to certain screens
    if (breadcrumb.category == 'navigation') {
      final sensitiveScreens = ['PaymentScreen', 'ProfileScreen'];
      if (sensitiveScreens.any(
        (screen) => breadcrumb.message?.contains(screen) ?? false,
      )) {
        return null;
      }
    }

    // Don't log API calls to certain endpoints
    if (breadcrumb.category == 'http') {
      final sensitiveEndpoints = ['/auth/', '/payment/'];
      if (sensitiveEndpoints.any(
        (endpoint) => breadcrumb.data?['url']?.toString().contains(endpoint) ?? false,
      )) {
        return null;
      }
    }

    return breadcrumb;
  }

  /// Mask email address
  static String _maskEmail(String email) {
    final parts = email.split('@');
    if (parts.length != 2) return email;

    final username = parts[0];
    final domain = parts[1];

    if (username.length <= 2) return email;

    return '${username.substring(0, 2)}***@$domain';
  }

  /// Capture exception with context
  static Future<void> captureException(
    dynamic exception, {
    dynamic stackTrace,
    String? hint,
    Map<String, dynamic>? extra,
  }) async {
    await Sentry.captureException(
      exception,
      stackTrace: stackTrace,
      hint: hint != null ? Hint.withMap({'hint': hint}) : null,
      withScope: (scope) {
        if (extra != null) {
          extra.forEach((key, value) {
            scope.setExtra(key, value);
          });
        }
      },
    );
  }

  /// Capture message
  static Future<void> captureMessage(
    String message, {
    SentryLevel level = SentryLevel.info,
    Map<String, dynamic>? extra,
  }) async {
    await Sentry.captureMessage(
      message,
      level: level,
      withScope: (scope) {
        if (extra != null) {
          extra.forEach((key, value) {
            scope.setExtra(key, value);
          });
        }
      },
    );
  }

  /// Set user context
  static void setUser(String userId, {String? email, String? username}) {
    Sentry.configureScope((scope) {
      scope.setUser(SentryUser(
        id: userId,
        email: email != null ? _maskEmail(email) : null,
        username: username,
      ));
    });
  }

  /// Clear user context
  static void clearUser() {
    Sentry.configureScope((scope) {
      scope.setUser(null);
    });
  }

  /// Add breadcrumb
  static void addBreadcrumb(
    String message, {
    String? category,
    SentryLevel level = SentryLevel.info,
    Map<String, dynamic>? data,
  }) {
    Sentry.addBreadcrumb(Breadcrumb(
      message: message,
      category: category,
      level: level,
      data: data,
    ));
  }

  // Configuration
  static const String _environment = String.fromEnvironment(
    'SENTRY_ENVIRONMENT',
    defaultValue: 'production',
  );

  static const double _tracesSampleRate = double.fromEnvironment(
    'SENTRY_TRACES_SAMPLE_RATE',
    defaultValue: 0.1,
  );

  static const bool _isEnabled = bool.fromEnvironment(
    'SENTRY_ENABLED',
    defaultValue: false,
  );

  static const String _appVersion = String.fromEnvironment(
    'APP_VERSION',
    defaultValue: '1.0.0',
  );

  static const String _buildNumber = String.fromEnvironment(
    'BUILD_NUMBER',
    defaultValue: '1',
  );
}

/// Sentry route observer for navigation tracking
class SentryRouteObserver extends RouteObserver<PageRoute<dynamic>> {
  @override
  void didPush(Route<dynamic> route, Route<dynamic>? previousRoute) {
    super.didPush(route, previousRoute);
    if (route is PageRoute) {
      SentryConfig.addBreadcrumb(
        'Navigation: ${route.settings.name}',
        category: 'navigation',
      );
    }
  }
}
