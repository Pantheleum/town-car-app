const Sentry = require('@sentry/node');
const Tracing = require('@sentry/tracing');

/**
 * Initialize Sentry Error Tracking for Production
 */
const initSentry = (app) => {
  // Only initialize in production or if explicitly enabled
  if (process.env.NODE_ENV !== 'production' && process.env.SENTRY_ENABLED !== 'true') {
    console.log('Sentry: Disabled (non-production environment)');
    return;
  }

  if (!process.env.SENTRY_DSN) {
    console.warn('Sentry: DSN not configured, error tracking disabled');
    return;
  }

  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || 'production',

    // Performance Monitoring
    tracesSampleRate: parseFloat(process.env.SENTRY_TRACES_SAMPLE_RATE) || 0.1,

    // Integration with Express
    integrations: [
      new Sentry.Integrations.Http({ tracing: true }),
      new Tracing.Integrations.Express({ app }),
      new Tracing.Integrations.Postgres(),
      new Tracing.Integrations.Prisma({ client: global.prisma }),
    ],

    // Release tracking
    release: process.env.SENTRY_RELEASE || `towncar-api@${process.env.npm_package_version}`,

    // Server name
    serverName: process.env.HOSTNAME || 'towncar-api',

    // Before send hook - filter sensitive data
    beforeSend(event, hint) {
      // Remove sensitive data from error reports
      if (event.request) {
        // Remove sensitive headers
        if (event.request.headers) {
          delete event.request.headers.authorization;
          delete event.request.headers.cookie;
          delete event.request.headers['x-api-key'];
        }

        // Remove sensitive query parameters
        if (event.request.query_string) {
          const sensitiveParams = ['password', 'token', 'secret', 'api_key'];
          sensitiveParams.forEach(param => {
            const regex = new RegExp(`${param}=[^&]*`, 'gi');
            event.request.query_string = event.request.query_string.replace(regex, `${param}=[FILTERED]`);
          });
        }

        // Remove sensitive data from request body
        if (event.request.data) {
          const sensitiveFields = ['password', 'passwordConfirm', 'token', 'secret', 'apiKey', 'creditCard', 'ssn'];
          const filterSensitiveData = (obj) => {
            if (typeof obj !== 'object' || obj === null) return obj;

            const filtered = Array.isArray(obj) ? [...obj] : { ...obj };

            for (const key in filtered) {
              if (sensitiveFields.some(field => key.toLowerCase().includes(field.toLowerCase()))) {
                filtered[key] = '[FILTERED]';
              } else if (typeof filtered[key] === 'object') {
                filtered[key] = filterSensitiveData(filtered[key]);
              }
            }

            return filtered;
          };

          event.request.data = filterSensitiveData(event.request.data);
        }
      }

      // Filter user data
      if (event.user) {
        // Keep only safe user identifiers
        event.user = {
          id: event.user.id,
          email: event.user.email ? event.user.email.replace(/(.{2}).*(@.*)/, '$1***$2') : undefined,
          role: event.user.role,
        };
      }

      return event;
    },

    // Ignore specific errors
    ignoreErrors: [
      // Browser errors that don't affect backend
      'Non-Error exception captured',
      'Non-Error promise rejection captured',

      // Network errors
      'NetworkError',
      'Network request failed',

      // User validation errors
      'ValidationError',

      // JWT errors (handled by app)
      'JsonWebTokenError',
      'TokenExpiredError',

      // Client disconnects
      'ECONNRESET',
      'EPIPE',
    ],

    // Before breadcrumb hook
    beforeBreadcrumb(breadcrumb) {
      // Filter sensitive data from breadcrumbs
      if (breadcrumb.category === 'http' && breadcrumb.data) {
        // Remove sensitive headers from HTTP breadcrumbs
        if (breadcrumb.data.headers) {
          delete breadcrumb.data.headers.authorization;
          delete breadcrumb.data.headers.cookie;
        }
      }

      // Don't log health check endpoints
      if (breadcrumb.category === 'http' && breadcrumb.data?.url?.includes('/health')) {
        return null;
      }

      return breadcrumb;
    },
  });

  console.log('Sentry: Initialized successfully');
  console.log(`  Environment: ${process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV}`);
  console.log(`  Sample Rate: ${parseFloat(process.env.SENTRY_TRACES_SAMPLE_RATE) || 0.1}`);
};

/**
 * Express middleware for Sentry request handler
 */
const requestHandler = () => {
  return Sentry.Handlers.requestHandler({
    user: ['id', 'email', 'role'],
    ip: true,
    request: true,
  });
};

/**
 * Express middleware for Sentry tracing
 */
const tracingHandler = () => {
  return Sentry.Handlers.tracingHandler();
};

/**
 * Express middleware for Sentry error handler
 */
const errorHandler = () => {
  return Sentry.Handlers.errorHandler({
    shouldHandleError(error) {
      // Report all errors with status code >= 500
      if (error.statusCode >= 500) {
        return true;
      }

      // Report specific error types even if status < 500
      const reportableErrors = ['DatabaseError', 'PaymentError', 'ExternalServiceError'];
      return reportableErrors.includes(error.name);
    },
  });
};

/**
 * Capture custom exception
 */
const captureException = (error, context = {}) => {
  Sentry.withScope((scope) => {
    // Add extra context
    if (context.user) {
      scope.setUser({
        id: context.user.id,
        email: context.user.email,
        role: context.user.role,
      });
    }

    if (context.tags) {
      Object.keys(context.tags).forEach(key => {
        scope.setTag(key, context.tags[key]);
      });
    }

    if (context.extra) {
      Object.keys(context.extra).forEach(key => {
        scope.setExtra(key, context.extra[key]);
      });
    }

    if (context.level) {
      scope.setLevel(context.level);
    }

    Sentry.captureException(error);
  });
};

/**
 * Capture custom message
 */
const captureMessage = (message, level = 'info', context = {}) => {
  Sentry.withScope((scope) => {
    if (context.user) {
      scope.setUser(context.user);
    }

    if (context.tags) {
      Object.keys(context.tags).forEach(key => {
        scope.setTag(key, context.tags[key]);
      });
    }

    if (context.extra) {
      Object.keys(context.extra).forEach(key => {
        scope.setExtra(key, context.extra[key]);
      });
    }

    scope.setLevel(level);
    Sentry.captureMessage(message);
  });
};

/**
 * Create a transaction for performance monitoring
 */
const startTransaction = (name, op) => {
  return Sentry.startTransaction({
    name,
    op,
  });
};

/**
 * Set user context
 */
const setUser = (user) => {
  Sentry.setUser({
    id: user.id,
    email: user.email,
    role: user.role,
  });
};

/**
 * Clear user context
 */
const clearUser = () => {
  Sentry.setUser(null);
};

module.exports = {
  initSentry,
  requestHandler,
  tracingHandler,
  errorHandler,
  captureException,
  captureMessage,
  startTransaction,
  setUser,
  clearUser,
  Sentry,
};
