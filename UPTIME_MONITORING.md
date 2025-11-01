# Town Car - Uptime Monitoring Guide

## Overview
This document outlines the uptime monitoring strategy, tools, and procedures for the Town Car production environment.

---

## Monitoring Strategy

### Objectives
- **99.9% Uptime Target**: Maximum 43 minutes downtime per month
- **Early Detection**: Alert before users notice issues
- **Global Coverage**: Monitor from multiple geographic locations
- **Comprehensive Coverage**: API, web, mobile backends, databases

---

## Recommended Monitoring Services

### 1. UptimeRobot (Recommended - Free & Paid Tiers)

#### Setup
1. Sign up: https://uptimerobot.com
2. Create monitors for each endpoint
3. Configure alert contacts
4. Set up public status page

#### Monitors to Create

**API Health Check**
- **URL**: https://api.towncar.com/health
- **Type**: HTTP(S)
- **Interval**: 5 minutes
- **Timeout**: 30 seconds
- **Expected Status**: 200
- **Alert Threshold**: 2 consecutive failures

**Customer App API**
- **URL**: https://api.towncar.com/api/v1/customer/health
- **Type**: HTTP(S)
- **Interval**: 5 minutes
- **Timeout**: 30 seconds
- **Expected Status**: 200

**Admin API**
- **URL**: https://api.towncar.com/api/v1/admin/health
- **Type**: HTTP(S)
- **Interval**: 5 minutes
- **Timeout**: 30 seconds
- **Expected Status**: 200

**Database Connectivity**
- **URL**: https://api.towncar.com/health/db
- **Type**: HTTP(S)
- **Interval**: 5 minutes
- **Expected Response**: "healthy"

**Redis Connectivity**
- **URL**: https://api.towncar.com/health/redis
- **Type**: HTTP(S)
- **Interval**: 5 minutes
- **Expected Response**: "healthy"

**CDN Availability**
- **URL**: https://cdn.towncar.com/health-check.txt
- **Type**: HTTP(S)
- **Interval**: 10 minutes
- **Expected Response**: "OK"

**Admin Panel**
- **URL**: https://admin.towncar.com
- **Type**: HTTP(S)
- **Interval**: 10 minutes
- **Expected Status**: 200

#### Alert Configuration
```yaml
Alert Contacts:
  - Type: Email
    Email: ops@towncar.com
    Threshold: Down

  - Type: SMS
    Phone: +1234567890
    Threshold: Down

  - Type: Slack
    Webhook: https://hooks.slack.com/services/XXX/YYY/ZZZ
    Channel: #towncar-alerts
    Threshold: Down

  - Type: PagerDuty
    Integration Key: XXXXXXXXXXXXX
    Threshold: Down
```

#### Public Status Page
- **URL**: https://status.towncar.com (or uptimerobot subdomain)
- **Features**:
  - Real-time status
  - 90-day uptime history
  - Incident timeline
  - Subscribe to updates

---

### 2. Pingdom (Alternative - Paid)

#### Advantages
- More detailed performance metrics
- Transaction monitoring
- Real user monitoring (RUM)
- Advanced alerting

#### Setup
1. Sign up: https://www.pingdom.com
2. Create uptime checks
3. Configure transaction monitoring
4. Set up custom alerts

#### Transaction Monitoring
Monitor critical user flows:
- User login
- Booking creation
- Payment processing
- Driver assignment

---

### 3. AWS CloudWatch Synthetics

#### Canary Scripts

**API Health Canary**
```javascript
const synthetics = require('Synthetics');
const log = require('SyntheticsLogger');

const apiHealthCheck = async function () {
    const https = require('https');

    const options = {
        hostname: 'api.towncar.com',
        port: 443,
        path: '/health',
        method: 'GET',
        timeout: 5000
    };

    return new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
            let body = '';

            res.on('data', (chunk) => {
                body += chunk;
            });

            res.on('end', () => {
                if (res.statusCode === 200) {
                    log.info('Health check passed');
                    resolve();
                } else {
                    reject(`Status code: ${res.statusCode}`);
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        req.on('timeout', () => {
            reject('Request timeout');
        });

        req.end();
    });
};

exports.handler = async () => {
    return await apiHealthCheck();
};
```

**Booking Flow Canary**
```javascript
const synthetics = require('Synthetics');
const log = require('SyntheticsLogger');

const bookingFlowCheck = async function () {
    // 1. Login
    const loginResponse = await makeRequest('/api/v1/auth/login', {
        email: 'test@example.com',
        password: 'test123'
    });

    const token = loginResponse.token;

    // 2. Get available vehicles
    const vehiclesResponse = await makeRequest('/api/v1/vehicles/available', null, token);

    if (!vehiclesResponse.data.length) {
        throw new Error('No vehicles available');
    }

    // 3. Create booking (test mode)
    const bookingResponse = await makeRequest('/api/v1/bookings', {
        vehicleId: vehiclesResponse.data[0].id,
        pickupLocation: 'Test Location',
        dropoffLocation: 'Test Destination',
        pickupTime: new Date().toISOString(),
        testMode: true
    }, token);

    if (!bookingResponse.id) {
        throw new Error('Booking creation failed');
    }

    log.info('Booking flow check passed');
};

exports.handler = async () => {
    return await bookingFlowCheck();
};
```

#### Deployment
```bash
# Create canary
aws synthetics create-canary \
    --name towncar-api-health \
    --runtime-version syn-nodejs-puppeteer-3.9 \
    --schedule Expression="rate(5 minutes)" \
    --execution-role-arn arn:aws:iam::ACCOUNT:role/CloudWatchSyntheticsRole \
    --code S3Bucket=towncar-canaries,S3Key=api-health-canary.zip
```

---

## Health Check Endpoints

### Implement in Backend

**Basic Health Check** (`/health`)
```javascript
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env.npm_package_version
    });
});
```

**Detailed Health Check** (`/health/detailed`)
```javascript
app.get('/health/detailed', async (req, res) => {
    const health = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        checks: {}
    };

    // Database check
    try {
        await prisma.$queryRaw`SELECT 1`;
        health.checks.database = { status: 'healthy' };
    } catch (error) {
        health.status = 'unhealthy';
        health.checks.database = { status: 'unhealthy', error: error.message };
    }

    // Redis check
    try {
        await redis.ping();
        health.checks.redis = { status: 'healthy' };
    } catch (error) {
        health.status = 'unhealthy';
        health.checks.redis = { status: 'unhealthy', error: error.message };
    }

    // S3 check
    try {
        await s3.headBucket({ Bucket: process.env.AWS_S3_BUCKET }).promise();
        health.checks.s3 = { status: 'healthy' };
    } catch (error) {
        health.status = 'unhealthy';
        health.checks.s3 = { status: 'unhealthy', error: error.message };
    }

    const statusCode = health.status === 'healthy' ? 200 : 503;
    res.status(statusCode).json(health);
});
```

**Database Health Check** (`/health/db`)
```javascript
app.get('/health/db', async (req, res) => {
    try {
        const startTime = Date.now();
        await prisma.$queryRaw`SELECT 1`;
        const responseTime = Date.now() - startTime;

        res.status(200).json({
            status: 'healthy',
            responseTime: `${responseTime}ms`
        });
    } catch (error) {
        res.status(503).json({
            status: 'unhealthy',
            error: error.message
        });
    }
});
```

**Redis Health Check** (`/health/redis`)
```javascript
app.get('/health/redis', async (req, res) => {
    try {
        const startTime = Date.now();
        await redis.ping();
        const responseTime = Date.now() - startTime;

        res.status(200).json({
            status: 'healthy',
            responseTime: `${responseTime}ms`
        });
    } catch (error) {
        res.status(503).json({
            status: 'unhealthy',
            error: error.message
        });
    }
});
```

---

## Monitoring Checklist

### Initial Setup
- [ ] Sign up for monitoring service
- [ ] Create health check endpoints in API
- [ ] Configure all monitors (API, DB, Redis, CDN, etc.)
- [ ] Set up alert contacts (email, SMS, Slack)
- [ ] Configure public status page
- [ ] Test alert delivery
- [ ] Document escalation procedures

### Weekly Tasks
- [ ] Review uptime metrics
- [ ] Check for false positives
- [ ] Verify alert delivery
- [ ] Review response times

### Monthly Tasks
- [ ] Analyze downtime incidents
- [ ] Review and adjust thresholds
- [ ] Test failover procedures
- [ ] Update monitoring documentation
- [ ] Generate uptime report

---

## Alert Response Procedures

### When Alert is Received

1. **Acknowledge Alert** (within 5 minutes)
   - Log into monitoring service
   - Verify the issue is real (not false positive)

2. **Initial Assessment** (within 10 minutes)
   ```bash
   # Check API status
   curl https://api.towncar.com/health

   # Check application logs
   ssh api.towncar.com "pm2 logs --lines 100"

   # Check AWS services
   aws cloudwatch get-metric-statistics --namespace AWS/RDS
   ```

3. **Escalate if Needed** (within 15 minutes)
   - Contact on-call engineer
   - Notify management for critical outages
   - Update status page

4. **Resolve Issue**
   - Follow disaster recovery procedures
   - Document steps taken
   - Verify resolution

5. **Post-Incident**
   - Update status page with resolution
   - Send customer communication if needed
   - Schedule post-mortem
   - Update documentation

---

## Monitoring Metrics

### Key Metrics to Track

**Availability**
- Uptime percentage (target: 99.9%)
- Mean Time Between Failures (MTBF)
- Mean Time To Recovery (MTTR)

**Performance**
- API response time (target: <500ms)
- Database query time (target: <100ms)
- Page load time (target: <3s)

**Errors**
- Error rate (target: <0.1%)
- 5XX errors
- 4XX errors
- Failed requests

---

## Reporting

### Weekly Report Template
```
Town Car Uptime Report - Week of [DATE]

Overall Uptime: 99.98%
Total Downtime: 8 minutes

Incidents:
1. [Date/Time] - [Duration] - [Cause] - [Resolution]

Performance Metrics:
- Average Response Time: 250ms
- 95th Percentile: 450ms
- 99th Percentile: 800ms

Recommendations:
- [Any recommendations for improvement]
```

### Monthly Report Template
```
Town Car Uptime Report - [MONTH YEAR]

Overall Uptime: 99.95%
Total Downtime: 21 minutes
SLA Target: 99.9% ✓ Met

Incidents Summary:
- Total Incidents: 2
- Critical: 1
- Major: 0
- Minor: 1

Top Issues:
1. Database connection timeout - 15 minutes
2. API rate limit exceeded - 6 minutes

Performance Summary:
- Average Response Time: 280ms
- Best Day: [Date] - 220ms
- Worst Day: [Date] - 450ms

Action Items:
1. Increase database connection pool
2. Optimize slow queries
3. Review rate limiting thresholds
```

---

## Integration with Incident Management

### PagerDuty Integration
```yaml
Service: Town Car Production API
Escalation Policy:
  Level 1: On-call Engineer (immediate)
  Level 2: Team Lead (after 15 minutes)
  Level 3: Engineering Manager (after 30 minutes)

Integration:
  - UptimeRobot
  - CloudWatch Alarms
  - Sentry (critical errors)
```

### Slack Integration
```yaml
Channel: #towncar-alerts
Notifications:
  - Service down alerts
  - Service up confirmations
  - Performance degradation warnings
  - Error rate spikes
```

---

## Cost Estimates

### UptimeRobot
- **Free Tier**: 50 monitors, 5-minute intervals
- **Pro Plan**: $7/month - 50 monitors, 1-minute intervals
- **Enterprise**: $29/month - 200 monitors, 1-minute intervals

### Pingdom
- **Starter**: $10/month - 10 checks
- **Standard**: $42/month - 50 checks
- **Advanced**: $100/month - 100 checks

### AWS CloudWatch Synthetics
- **Canary Runs**: $0.0012 per canary run
- **Example**: 6 canaries @ 5-minute intervals = ~$60/month

---

## Best Practices

1. **Monitor from Multiple Locations**: Detect regional issues
2. **Set Appropriate Intervals**: Balance cost vs. detection speed
3. **Avoid False Positives**: Set reasonable thresholds
4. **Test Regularly**: Simulate failures to verify monitoring
5. **Document Procedures**: Clear escalation paths
6. **Review Regularly**: Adjust based on patterns
7. **Communicate Proactively**: Update status page quickly

---

**Last Updated**: 2025-10-30
**Document Version**: 1.0
