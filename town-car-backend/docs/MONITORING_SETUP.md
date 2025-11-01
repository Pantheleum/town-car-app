# Monitoring & Logging Setup Guide

**Project:** Town Car Application
**Version:** 1.0.0
**Last Updated:** 2025-10-30
**Status:** Production Ready

---

## Table of Contents

1. [Overview](#overview)
2. [Error Tracking with Sentry](#error-tracking-with-sentry)
3. [Application Logging](#application-logging)
4. [CloudWatch Monitoring](#cloudwatch-monitoring)
5. [APM with New Relic](#apm-with-new-relic)
6. [Uptime Monitoring](#uptime-monitoring)
7. [Log Aggregation](#log-aggregation)
8. [Alerting Configuration](#alerting-configuration)
9. [Dashboards](#dashboards)
10. [Best Practices](#best-practices)

---

## Overview

Comprehensive monitoring and logging strategy for the Town Car application to ensure:

- **Real-time error detection**
- **Performance monitoring**
- **System health tracking**
- **Proactive alerting**
- **Debugging capabilities**

### Monitoring Stack

- **Error Tracking:** Sentry
- **Application Logs:** Winston + CloudWatch Logs
- **Metrics:** CloudWatch Metrics
- **APM:** New Relic (optional)
- **Uptime:** Pingdom/UptimeRobot
- **Dashboards:** CloudWatch Dashboards + Grafana

---

## Error Tracking with Sentry

### 1. Sentry Account Setup

1. **Create Account**: https://sentry.io
2. **Create Project**: Node.js
3. **Copy DSN**: `https://xxxxx@sentry.io/xxxxx`

### 2. Installation

```bash
cd town-car-backend
npm install @sentry/node @sentry/integrations
```

### 3. Configuration

**File:** `src/config/sentry.js`

```javascript
const Sentry = require('@sentry/node');
const { RewriteFrames } = require('@sentry/integrations');

/**
 * Initialize Sentry error tracking
 */
const initSentry = () => {
  if (process.env.NODE_ENV === 'production' && process.env.SENTRY_DSN) {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV,
      release: `towncar-api@${process.env.npm_package_version}`,

      // Performance Monitoring
      tracesSampleRate: parseFloat(process.env.SENTRY_TRACES_SAMPLE_RATE) || 0.1,

      // Integrations
      integrations: [
        new Sentry.Integrations.Http({ tracing: true }),
        new RewriteFrames({
          root: global.__dirname,
        }),
      ],

      // Filter sensitive data
      beforeSend(event, hint) {
        // Don't send health check errors
        if (event.request?.url?.includes('/health')) {
          return null;
        }

        // Remove sensitive data from breadcrumbs
        if (event.breadcrumbs) {
          event.breadcrumbs = event.breadcrumbs.map(breadcrumb => {
            if (breadcrumb.data) {
              delete breadcrumb.data.password;
              delete breadcrumb.data.token;
              delete breadcrumb.data.apiKey;
            }
            return breadcrumb;
          });
        }

        return event;
      },

      // Ignore certain errors
      ignoreErrors: [
        'ECONNREFUSED',
        'ETIMEDOUT',
        'NetworkError',
        'AbortError',
      ],
    });

    console.log('Sentry initialized successfully');
  }
};

/**
 * Capture exception with context
 */
const captureException = (error, context = {}) => {
  if (process.env.NODE_ENV === 'production') {
    Sentry.withScope((scope) => {
      // Add context
      Object.keys(context).forEach(key => {
        scope.setContext(key, context[key]);
      });

      // Capture exception
      Sentry.captureException(error);
    });
  }
};

/**
 * Capture message with level
 */
const captureMessage = (message, level = 'info', context = {}) => {
  if (process.env.NODE_ENV === 'production') {
    Sentry.withScope((scope) => {
      scope.setLevel(level);

      // Add context
      Object.keys(context).forEach(key => {
        scope.setContext(key, context[key]);
      });

      Sentry.captureMessage(message);
    });
  }
};

/**
 * Set user context
 */
const setUser = (user) => {
  if (process.env.NODE_ENV === 'production' && user) {
    Sentry.setUser({
      id: user.id,
      email: user.email,
      username: user.name,
    });
  }
};

module.exports = {
  Sentry,
  initSentry,
  captureException,
  captureMessage,
  setUser,
};
```

### 4. Integration with Express

**File:** `src/server.js`

```javascript
const express = require('express');
const { Sentry, initSentry } = require('./config/sentry');

const app = express();

// Initialize Sentry before other middleware
initSentry();

// Sentry request handler (must be first)
app.use(Sentry.Handlers.requestHandler());

// Sentry tracing middleware
app.use(Sentry.Handlers.tracingHandler());

// Your routes and middleware
app.use('/api', routes);

// Sentry error handler (must be before any other error middleware)
app.use(Sentry.Handlers.errorHandler());

// Your error handler
app.use((err, req, res, next) => {
  // Error handling logic
  res.status(err.status || 500).json({
    error: err.message,
  });
});
```

### 5. Usage in Code

```javascript
const { captureException, captureMessage, setUser } = require('./config/sentry');

// Capture exceptions
try {
  // Some risky operation
  throw new Error('Something went wrong');
} catch (error) {
  captureException(error, {
    user: { id: userId },
    extra: { operation: 'payment_processing' },
  });
}

// Capture messages
captureMessage('Payment threshold exceeded', 'warning', {
  payment: { amount: 10000, userId },
});

// Set user context
app.use((req, res, next) => {
  if (req.user) {
    setUser(req.user);
  }
  next();
});
```

### 6. Sentry Alerts

**Configure in Sentry Dashboard:**

1. **Project Settings** > **Alerts**
2. **Create Alert Rules:**
   - New error detected
   - Error frequency threshold
   - Error count spike
   - Performance degradation

3. **Configure Notifications:**
   - Email
   - Slack
   - PagerDuty
   - Webhook

---

## Application Logging

### 1. Winston Logger Setup

**File:** `src/config/logger.js`

```javascript
const winston = require('winston');
const path = require('path');

/**
 * Custom log format
 */
const customFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

/**
 * Console format for development
 */
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta)}`;
    }
    return msg;
  })
);

/**
 * Create transports based on environment
 */
const createTransports = () => {
  const transports = [];

  // Console transport (always enabled)
  transports.push(
    new winston.transports.Console({
      format: process.env.NODE_ENV === 'production' ? customFormat : consoleFormat,
      level: process.env.LOG_LEVEL || 'info',
    })
  );

  // File transports for production
  if (process.env.NODE_ENV === 'production') {
    // Error log
    transports.push(
      new winston.transports.File({
        filename: path.join(process.env.LOG_FILE_PATH || '/var/log/towncar', 'error.log'),
        level: 'error',
        format: customFormat,
        maxsize: 10 * 1024 * 1024, // 10MB
        maxFiles: 5,
      })
    );

    // Combined log
    transports.push(
      new winston.transports.File({
        filename: path.join(process.env.LOG_FILE_PATH || '/var/log/towncar', 'combined.log'),
        format: customFormat,
        maxsize: 10 * 1024 * 1024, // 10MB
        maxFiles: 7,
      })
    );
  }

  return transports;
};

/**
 * Create logger instance
 */
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: customFormat,
  transports: createTransports(),
  exitOnError: false,
});

/**
 * Stream for Morgan HTTP logger
 */
logger.stream = {
  write: (message) => {
    logger.info(message.trim());
  },
};

/**
 * Log request helper
 */
logger.logRequest = (req, res, responseTime) => {
  logger.info('HTTP Request', {
    method: req.method,
    url: req.originalUrl,
    status: res.statusCode,
    responseTime: `${responseTime}ms`,
    ip: req.ip,
    userAgent: req.get('user-agent'),
    userId: req.user?.id,
  });
};

/**
 * Log error helper
 */
logger.logError = (error, req = null) => {
  const errorLog = {
    message: error.message,
    stack: error.stack,
    name: error.name,
  };

  if (req) {
    errorLog.request = {
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userId: req.user?.id,
    };
  }

  logger.error('Application Error', errorLog);
};

module.exports = logger;
```

### 2. Usage in Application

```javascript
const logger = require('./config/logger');

// Info logging
logger.info('User logged in', { userId: user.id });

// Error logging
logger.error('Payment failed', { error: err.message, userId });

// Warning logging
logger.warn('High memory usage', { usage: memoryUsage });

// Debug logging
logger.debug('Debug information', { data: debugData });

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.logRequest(req, res, duration);
  });
  next();
});

// Error logging
app.use((err, req, res, next) => {
  logger.logError(err, req);
  res.status(500).json({ error: 'Internal server error' });
});
```

---

## CloudWatch Monitoring

### 1. CloudWatch Logs Setup

**Install AWS SDK:**

```bash
npm install aws-sdk winston-cloudwatch
```

**Configure CloudWatch Transport:**

```javascript
const WinsonCloudWatch = require('winston-cloudwatch');

if (process.env.CLOUDWATCH_LOGS_ENABLED === 'true') {
  logger.add(
    new WinsonCloudWatch({
      logGroupName: process.env.CLOUDWATCH_LOG_GROUP || '/aws/towncar/api',
      logStreamName: `${process.env.NODE_ENV}-${new Date().toISOString().split('T')[0]}`,
      awsRegion: process.env.AWS_REGION || 'us-east-1',
      messageFormatter: ({ level, message, ...meta }) => {
        return JSON.stringify({ level, message, ...meta });
      },
    })
  );
}
```

### 2. Custom CloudWatch Metrics

**File:** `src/utils/metrics.js`

```javascript
const AWS = require('aws-sdk');

const cloudwatch = new AWS.CloudWatch({
  region: process.env.AWS_REGION || 'us-east-1',
});

/**
 * Send custom metric to CloudWatch
 */
const sendMetric = async (metricName, value, unit = 'Count', dimensions = []) => {
  try {
    const params = {
      Namespace: 'TownCar',
      MetricData: [
        {
          MetricName: metricName,
          Value: value,
          Unit: unit,
          Timestamp: new Date(),
          Dimensions: dimensions,
        },
      ],
    };

    await cloudwatch.putMetricData(params).promise();
  } catch (error) {
    console.error('Failed to send metric to CloudWatch:', error);
  }
};

/**
 * Track API response time
 */
const trackResponseTime = (endpoint, duration) => {
  sendMetric('APIResponseTime', duration, 'Milliseconds', [
    { Name: 'Endpoint', Value: endpoint },
  ]);
};

/**
 * Track error rate
 */
const trackError = (errorType) => {
  sendMetric('ErrorCount', 1, 'Count', [
    { Name: 'ErrorType', Value: errorType },
  ]);
};

/**
 * Track appointment booking
 */
const trackAppointmentBooking = (status) => {
  sendMetric('AppointmentBookings', 1, 'Count', [
    { Name: 'Status', Value: status },
  ]);
};

/**
 * Track payment processing
 */
const trackPayment = (amount, status) => {
  sendMetric('PaymentAmount', amount, 'None', [
    { Name: 'Status', Value: status },
  ]);

  sendMetric('PaymentCount', 1, 'Count', [
    { Name: 'Status', Value: status },
  ]);
};

module.exports = {
  sendMetric,
  trackResponseTime,
  trackError,
  trackAppointmentBooking,
  trackPayment,
};
```

**Usage:**

```javascript
const { trackResponseTime, trackError, trackPayment } = require('./utils/metrics');

// Track response time
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    trackResponseTime(req.route?.path || req.path, duration);
  });
  next();
});

// Track errors
app.use((err, req, res, next) => {
  trackError(err.name || 'UnknownError');
  next(err);
});

// Track payments
paymentController.processPayment = async (req, res) => {
  try {
    const payment = await stripeService.createPayment(req.body);
    trackPayment(payment.amount, 'success');
    res.json(payment);
  } catch (error) {
    trackPayment(req.body.amount, 'failed');
    throw error;
  }
};
```

### 3. CloudWatch Alarms

**Create Alarms via AWS CLI:**

```bash
# API Response Time Alarm
aws cloudwatch put-metric-alarm \
  --alarm-name towncar-api-response-time-high \
  --alarm-description "Alert when API response time exceeds 500ms" \
  --metric-name APIResponseTime \
  --namespace TownCar \
  --statistic Average \
  --period 300 \
  --evaluation-periods 2 \
  --threshold 500 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions arn:aws:sns:us-east-1:123456789012:towncar-alerts

# Error Rate Alarm
aws cloudwatch put-metric-alarm \
  --alarm-name towncar-error-rate-high \
  --alarm-description "Alert when error rate exceeds 1%" \
  --metric-name ErrorCount \
  --namespace TownCar \
  --statistic Sum \
  --period 300 \
  --evaluation-periods 2 \
  --threshold 10 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions arn:aws:sns:us-east-1:123456789012:towncar-alerts

# CPU Utilization Alarm
aws cloudwatch put-metric-alarm \
  --alarm-name towncar-cpu-utilization-high \
  --alarm-description "Alert when CPU utilization exceeds 70%" \
  --metric-name CPUUtilization \
  --namespace AWS/EC2 \
  --statistic Average \
  --period 300 \
  --evaluation-periods 2 \
  --threshold 70 \
  --comparison-operator GreaterThanThreshold \
  --dimensions Name=InstanceId,Value=i-1234567890abcdef0 \
  --alarm-actions arn:aws:sns:us-east-1:123456789012:towncar-alerts

# Memory Utilization Alarm
aws cloudwatch put-metric-alarm \
  --alarm-name towncar-memory-utilization-high \
  --alarm-description "Alert when memory utilization exceeds 80%" \
  --metric-name MemoryUtilization \
  --namespace System/Linux \
  --statistic Average \
  --period 300 \
  --evaluation-periods 2 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions arn:aws:sns:us-east-1:123456789012:towncar-alerts

# Database Connection Count Alarm
aws cloudwatch put-metric-alarm \
  --alarm-name towncar-db-connections-high \
  --alarm-description "Alert when DB connections exceed 80" \
  --metric-name DatabaseConnections \
  --namespace AWS/RDS \
  --statistic Average \
  --period 300 \
  --evaluation-periods 2 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --dimensions Name=DBInstanceIdentifier,Value=towncar-prod-db \
  --alarm-actions arn:aws:sns:us-east-1:123456789012:towncar-alerts
```

### 4. CloudWatch Dashboard

**Create Dashboard JSON:**

```json
{
  "widgets": [
    {
      "type": "metric",
      "properties": {
        "metrics": [
          ["TownCar", "APIResponseTime", { "stat": "Average" }],
          [".", ".", { "stat": "p99" }]
        ],
        "period": 300,
        "stat": "Average",
        "region": "us-east-1",
        "title": "API Response Time",
        "yAxis": {
          "left": {
            "label": "Milliseconds"
          }
        }
      }
    },
    {
      "type": "metric",
      "properties": {
        "metrics": [
          ["TownCar", "ErrorCount", { "stat": "Sum" }]
        ],
        "period": 300,
        "stat": "Sum",
        "region": "us-east-1",
        "title": "Error Count"
      }
    },
    {
      "type": "metric",
      "properties": {
        "metrics": [
          ["AWS/EC2", "CPUUtilization", { "stat": "Average" }]
        ],
        "period": 300,
        "stat": "Average",
        "region": "us-east-1",
        "title": "CPU Utilization"
      }
    },
    {
      "type": "metric",
      "properties": {
        "metrics": [
          ["AWS/RDS", "DatabaseConnections", { "stat": "Average" }]
        ],
        "period": 300,
        "stat": "Average",
        "region": "us-east-1",
        "title": "Database Connections"
      }
    }
  ]
}
```

**Create Dashboard:**

```bash
aws cloudwatch put-dashboard \
  --dashboard-name TownCarProduction \
  --dashboard-body file://cloudwatch-dashboard.json
```

---

## APM with New Relic (Optional)

### 1. Installation

```bash
npm install newrelic
```

### 2. Configuration

**File:** `newrelic.js` (in project root)

```javascript
'use strict';

exports.config = {
  app_name: ['Town Car API'],
  license_key: process.env.NEW_RELIC_LICENSE_KEY,
  logging: {
    level: 'info',
  },
  allow_all_headers: true,
  attributes: {
    exclude: [
      'request.headers.cookie',
      'request.headers.authorization',
      'request.headers.proxyAuthorization',
      'request.headers.setCookie*',
      'request.headers.x*',
      'response.headers.cookie',
      'response.headers.authorization',
      'response.headers.proxyAuthorization',
      'response.headers.setCookie*',
      'response.headers.x*',
    ],
  },
};
```

### 3. Usage

**Load New Relic first in your app:**

```javascript
// src/server.js
require('newrelic'); // Must be first!
const express = require('express');
// ... rest of your code
```

---

## Uptime Monitoring

### 1. Pingdom Setup

1. **Create Account**: https://www.pingdom.com
2. **Add Checks:**

**API Health Check:**
- Name: Town Car API Health
- URL: https://api.towncar.com/health
- Check interval: 1 minute
- Alert after: 1 failure

**Website Check:**
- Name: Town Car Website
- URL: https://towncar.com
- Check interval: 1 minute
- Alert after: 1 failure

### 2. UptimeRobot Setup (Free Alternative)

1. **Create Account**: https://uptimerobot.com
2. **Add Monitors:**

```
Monitor 1:
- Type: HTTP(s)
- URL: https://api.towncar.com/health
- Interval: 5 minutes
- Alert contacts: your-email@example.com

Monitor 2:
- Type: HTTP(s)
- URL: https://towncar.com
- Interval: 5 minutes
- Alert contacts: your-email@example.com
```

### 3. StatusCake Setup

Similar to Pingdom and UptimeRobot, configure monitors for:
- API health endpoint
- Website
- Admin panel

---

## Log Aggregation

### Option 1: ELK Stack (Elasticsearch, Logstash, Kibana)

**Docker Compose Setup:**

```yaml
version: '3.7'
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.5.0
    environment:
      - discovery.type=single-node
      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"
    ports:
      - "9200:9200"
    volumes:
      - elasticsearch-data:/usr/share/elasticsearch/data

  logstash:
    image: docker.elastic.co/logstash/logstash:8.5.0
    volumes:
      - ./logstash/config:/usr/share/logstash/pipeline
    ports:
      - "5044:5044"
    depends_on:
      - elasticsearch

  kibana:
    image: docker.elastic.co/kibana/kibana:8.5.0
    ports:
      - "5601:5601"
    depends_on:
      - elasticsearch

volumes:
  elasticsearch-data:
```

### Option 2: CloudWatch Logs Insights

**Query Examples:**

```sql
-- Find errors in last hour
fields @timestamp, @message
| filter @message like /ERROR/
| sort @timestamp desc
| limit 100

-- API response time analysis
fields @timestamp, responseTime
| filter @message like /HTTP Request/
| stats avg(responseTime), max(responseTime), min(responseTime) by bin(5m)

-- Top error messages
fields @timestamp, @message
| filter level = "error"
| stats count() by @message
| sort count desc
| limit 10
```

---

## Alerting Configuration

### 1. SNS Topic Setup

```bash
# Create SNS topic
aws sns create-topic --name towncar-alerts

# Subscribe email
aws sns subscribe \
  --topic-arn arn:aws:sns:us-east-1:123456789012:towncar-alerts \
  --protocol email \
  --notification-endpoint devops@towncar.com

# Subscribe SMS
aws sns subscribe \
  --topic-arn arn:aws:sns:us-east-1:123456789012:towncar-alerts \
  --protocol sms \
  --notification-endpoint +1234567890
```

### 2. Slack Integration

**Create Slack Webhook:**

```bash
# Set webhook URL in environment
export SLACK_WEBHOOK_URL="https://hooks.slack.com/services/YOUR/WEBHOOK/URL"
```

**Send Alerts to Slack:**

```javascript
const axios = require('axios');

const sendSlackAlert = async (message, severity = 'info') => {
  const colors = {
    error: '#dc3545',
    warning: '#ffc107',
    info: '#17a2b8',
    success: '#28a745',
  };

  try {
    await axios.post(process.env.SLACK_WEBHOOK_URL, {
      attachments: [
        {
          color: colors[severity],
          title: 'Town Car Alert',
          text: message,
          ts: Math.floor(Date.now() / 1000),
        },
      ],
    });
  } catch (error) {
    console.error('Failed to send Slack alert:', error);
  }
};
```

### 3. PagerDuty Integration

**Setup:**

1. Create PagerDuty account
2. Create service integration
3. Get integration key
4. Configure SNS to PagerDuty

---

## Dashboards

### 1. Grafana Dashboard (Optional)

**Install Grafana:**

```bash
docker run -d -p 3000:3000 grafana/grafana
```

**Configure Data Sources:**
- CloudWatch
- Prometheus (if using)

**Create Dashboards:**
- API Performance
- System Resources
- Business Metrics

### 2. Custom Dashboard with React

Create a simple monitoring dashboard for the admin panel showing:
- System health
- Active users
- Recent errors
- API response times
- Database metrics

---

## Best Practices

### 1. Logging Best Practices

- **Use appropriate log levels**
  - ERROR: Errors that need immediate attention
  - WARN: Warnings that need investigation
  - INFO: Important business events
  - DEBUG: Detailed diagnostic information

- **Include context**
  ```javascript
  logger.info('Payment processed', {
    userId: user.id,
    amount: payment.amount,
    transactionId: payment.id,
  });
  ```

- **Don't log sensitive data**
  - Passwords
  - API keys
  - Credit card numbers
  - Personal information

- **Use structured logging**
  ```javascript
  // Good
  logger.info('User login', { userId, email, ip });

  // Bad
  logger.info(`User ${userId} logged in from ${ip}`);
  ```

### 2. Monitoring Best Practices

- **Monitor what matters**
  - User-facing metrics
  - Business KPIs
  - System health

- **Set appropriate thresholds**
  - Not too sensitive (alert fatigue)
  - Not too lenient (miss real issues)

- **Create runbooks**
  - Document how to respond to alerts
  - Include troubleshooting steps

### 3. Alert Best Practices

- **Actionable alerts only**
  - Every alert should require action
  - If not actionable, it's not an alert

- **Alert routing**
  - Critical: Page on-call engineer
  - High: Slack + email
  - Medium: Email only
  - Low: Dashboard only

- **Alert documentation**
  - What the alert means
  - Why it matters
  - How to fix it

---

## Monitoring Checklist

### Initial Setup
- [ ] Sentry configured and tested
- [ ] Winston logger configured
- [ ] CloudWatch Logs enabled
- [ ] CloudWatch Metrics configured
- [ ] CloudWatch Alarms created
- [ ] SNS topic for alerts
- [ ] Uptime monitoring configured
- [ ] Dashboard created

### Ongoing
- [ ] Review error rates weekly
- [ ] Analyze slow queries monthly
- [ ] Review alert thresholds monthly
- [ ] Update dashboards as needed
- [ ] Test alert notifications quarterly

---

## Support & Resources

### Documentation
- Sentry: https://docs.sentry.io
- Winston: https://github.com/winstonjs/winston
- CloudWatch: https://docs.aws.amazon.com/cloudwatch

### Support
- **DevOps Team**: devops@towncar.com
- **On-Call Engineer**: +1-XXX-XXX-XXXX

---

**Document Version:** 1.0.0
**Last Review:** 2025-10-30
**Next Review:** 2025-11-30
