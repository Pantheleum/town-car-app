import 'package:flutter/foundation.dart';
import 'package:sentry_flutter/sentry_flutter.dart';

/// Sentry Configuration for Admin App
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
        options.release = 'towncar-admin@$_appVersion';
        options.dist = _buildNumber;

        // Debug options
        options.debug = kDebugMode;

        // Attach screenshots on errors (admin app)
        options.attachScreenshot = true;
        options.screenshotQuality = SentryScreenshotQuality.high;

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
      filteredHeaders.remove('x-admin-token');

      event = event.copyWith(
        request: event.request!.copyWith(
          headers: filteredHeaders,
        ),
      );
    }

    // Filter user data (admin)
    if (event.user != null) {
      final user = event.user!;
      event = event.copyWith(
        user: SentryUser(
          id: user.id,
          email: user.email != null ? _maskEmail(user.email!) : null,
          data: {'role': 'admin'}, // Mark as admin for better filtering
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
        'adminToken',
        'paymentInfo',
        'customerData',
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
    // Don't log navigation to sensitive admin screens
    if (breadcrumb.category == 'navigation') {
      final sensitiveScreens = [
        'AdminPasswordScreen',
        'SystemConfigScreen',
        'PaymentSettingsScreen',
      ];
      if (sensitiveScreens.any(
        (screen) => breadcrumb.message?.contains(screen) ?? false,
      )) {
        return null;
      }
    }

    // Filter API calls to sensitive endpoints
    if (breadcrumb.category == 'http') {
      final data = breadcrumb.data;
      if (data != null && data['url'] != null) {
        final url = data['url'].toString();

        // Don't log calls to auth or admin endpoints
        final sensitiveEndpoints = [
          '/admin/auth/',
          '/admin/settings/',
          '/admin/payments/',
        ];

        if (sensitiveEndpoints.any((endpoint) => url.contains(endpoint))) {
          return null;
        }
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
    SentryLevel level = SentryLevel.error,
  }) async {
    await Sentry.captureException(
      exception,
      stackTrace: stackTrace,
      hint: hint != null ? Hint.withMap({'hint': hint}) : null,
      withScope: (scope) {
        scope.setTag('app', 'admin');
        if (extra != null) {
          extra.forEach((key, value) {
            scope.setExtra(key, value);
          });
        }
        scope.level = level;
      },
    );
  }

  /// Capture message
  static Future<void> captureMessage(
    String message, {
    SentryLevel level = SentryLevel.info,
    Map<String, dynamic>? extra,
    Map<String, String>? tags,
  }) async {
    await Sentry.captureMessage(
      message,
      level: level,
      withScope: (scope) {
        scope.setTag('app', 'admin');
        if (extra != null) {
          extra.forEach((key, value) {
            scope.setExtra(key, value);
          });
        }
        if (tags != null) {
          tags.forEach((key, value) {
            scope.setTag(key, value);
          });
        }
      },
    );
  }

  /// Set admin user context
  static void setAdminUser(
    String userId, {
    String? email,
    String? role,
  }) {
    Sentry.configureScope((scope) {
      scope.setUser(SentryUser(
        id: userId,
        email: email != null ? _maskEmail(email) : null,
        data: {
          'role': role ?? 'admin',
          'app': 'admin',
        },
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

  /// Add admin action breadcrumb (for audit trail)
  static void addAdminAction(
    String action, {
    Map<String, dynamic>? details,
  }) {
    Sentry.addBreadcrumb(Breadcrumb(
      message: 'Admin Action: $action',
      category: 'admin.action',
      level: SentryLevel.info,
      data: {
        'action': action,
        'timestamp': DateTime.now().toIso8601String(),
        ...?details,
      },
    ));
  }

  // Configuration
  static const String _environment = String.fromEnvironment(
    'SENTRY_ENVIRONMENT',
    defaultValue: 'production',
  );

  static const double _tracesSampleRate = double.fromEnvironment(
    'SENTRY_TRACES_SAMPLE_RATE',
    defaultValue: 0.2, // Higher for admin app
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
        data: {'screen': route.settings.name},
      );
    }
  }

  @override
  void didPop(Route<dynamic> route, Route<dynamic>? previousRoute) {
    super.didPop(route, previousRoute);
    if (previousRoute is PageRoute) {
      SentryConfig.addBreadcrumb(
        'Navigation: Back to ${previousRoute.settings.name}',
        category: 'navigation',
        data: {'screen': previousRoute.settings.name},
      );
    }
  }
}
