# Production Security Hardening Checklist

**Project:** Town Car Application
**Version:** 1.0.0
**Last Updated:** 2025-10-30
**Status:** Production Ready

---

## Table of Contents

1. [Overview](#overview)
2. [Infrastructure Security](#infrastructure-security)
3. [Application Security](#application-security)
4. [Database Security](#database-security)
5. [API Security](#api-security)
6. [Access Control](#access-control)
7. [Data Protection](#data-protection)
8. [Monitoring & Auditing](#monitoring--auditing)
9. [Compliance](#compliance)
10. [Security Incident Response](#security-incident-response)

---

## Overview

This security hardening checklist ensures the Town Car application meets industry-standard security practices and protects against common vulnerabilities.

### Security Objectives

- **Confidentiality:** Protect sensitive data from unauthorized access
- **Integrity:** Ensure data accuracy and prevent tampering
- **Availability:** Maintain service availability and prevent DoS
- **Compliance:** Meet regulatory requirements (GDPR, PCI-DSS)

### Security Frameworks

- OWASP Top 10
- CIS AWS Foundations Benchmark
- NIST Cybersecurity Framework
- PCI DSS (for payment processing)

---

## Infrastructure Security

### Network Security

#### VPC Configuration

- [ ] VPC created with private subnets for application/database
- [ ] Public subnets only for load balancers and NAT gateways
- [ ] Network ACLs configured with least privilege
- [ ] Flow logs enabled for VPC
- [ ] VPC endpoints used for AWS services

**Verification:**
```bash
# Check VPC configuration
aws ec2 describe-vpcs --vpc-ids vpc-xxxxx

# Check flow logs
aws ec2 describe-flow-logs --filter Name=resource-id,Values=vpc-xxxxx

# Check subnets
aws ec2 describe-subnets --filters Name=vpc-id,Values=vpc-xxxxx
```

#### Security Groups

- [ ] Default security group denies all inbound traffic
- [ ] Security groups follow least privilege (only required ports open)
- [ ] No security group allows 0.0.0.0/0 on SSH (port 22)
- [ ] Security groups have descriptive names and descriptions
- [ ] Regular audit of security group rules

**Required Security Groups:**

| Name | Inbound Rules | Purpose |
|------|---------------|---------|
| lb-sg | 80, 443 from 0.0.0.0/0 | Load balancer |
| app-sg | 5000 from lb-sg | Application servers |
| db-sg | 5432 from app-sg | Database |
| redis-sg | 6379 from app-sg | Redis cache |

**Verification:**
```bash
# List all security groups
aws ec2 describe-security-groups \
  --query 'SecurityGroups[*].[GroupId,GroupName,Description]' \
  --output table

# Check for open SSH access
aws ec2 describe-security-groups \
  --filters Name=ip-permission.from-port,Values=22 \
  --query 'SecurityGroups[?IpPermissions[?IpRanges[?CidrIp==`0.0.0.0/0`]]].[GroupId,GroupName]'
```

#### Port Security

- [ ] Only required ports open (80, 443)
- [ ] SSH access restricted to bastion host or VPN
- [ ] Database ports not publicly accessible
- [ ] Redis/ElastiCache not publicly accessible
- [ ] Management ports (8080, etc.) blocked externally

**Port Configuration:**
```
Allowed External:
- 80 (HTTP) → 443 redirect
- 443 (HTTPS) → Application

Blocked External:
- 22 (SSH)
- 5432 (PostgreSQL)
- 6379 (Redis)
- 3306 (MySQL)
- 27017 (MongoDB)
- All other ports
```

### SSL/TLS Configuration

- [ ] HTTPS enforced on all endpoints
- [ ] Valid SSL certificate from trusted CA
- [ ] TLS 1.2+ only (TLS 1.0 and 1.1 disabled)
- [ ] Strong cipher suites configured
- [ ] HSTS header enabled
- [ ] Certificate auto-renewal configured

**Verification:**
```bash
# Test SSL configuration
openssl s_client -connect api.towncar.com:443

# Check SSL Labs rating
# Visit: https://www.ssllabs.com/ssltest/analyze.html?d=api.towncar.com
```

**Expected SSL Labs Rating:** A or A+

### AWS WAF (Web Application Firewall)

- [ ] WAF enabled on CloudFront/ALB
- [ ] Rate limiting rules configured
- [ ] SQL injection protection enabled
- [ ] XSS protection enabled
- [ ] Known bad inputs blocked
- [ ] Geo-blocking configured (if needed)

**WAF Rules:**
```json
{
  "Rules": [
    {
      "Name": "RateLimitRule",
      "Priority": 1,
      "Action": "BLOCK",
      "Statement": {
        "RateBasedStatement": {
          "Limit": 2000,
          "AggregateKeyType": "IP"
        }
      }
    },
    {
      "Name": "SQLInjectionRule",
      "Priority": 2,
      "Action": "BLOCK",
      "Statement": {
        "ManagedRuleGroupStatement": {
          "VendorName": "AWS",
          "Name": "AWSManagedRulesSQLiRuleSet"
        }
      }
    },
    {
      "Name": "XSSRule",
      "Priority": 3,
      "Action": "BLOCK",
      "Statement": {
        "ManagedRuleGroupStatement": {
          "VendorName": "AWS",
          "Name": "AWSManagedRulesKnownBadInputsRuleSet"
        }
      }
    }
  ]
}
```

### EC2 Instance Security

- [ ] SSH key-based authentication only (no passwords)
- [ ] Root login disabled
- [ ] Automatic security updates enabled
- [ ] Unnecessary services disabled
- [ ] Fail2ban or similar intrusion prevention installed
- [ ] Instance Metadata Service v2 (IMDSv2) enforced

**Verification:**
```bash
# Check SSH configuration
sudo cat /etc/ssh/sshd_config | grep -E "PasswordAuthentication|PermitRootLogin"

# Check automatic updates
sudo systemctl status unattended-upgrades

# Check IMDSv2
aws ec2 describe-instances \
  --instance-ids i-xxxxx \
  --query 'Reservations[].Instances[].MetadataOptions.HttpTokens'
```

---

## Application Security

### Security Headers

- [ ] HSTS (HTTP Strict Transport Security) enabled
- [ ] Content Security Policy (CSP) configured
- [ ] X-Frame-Options set to DENY or SAMEORIGIN
- [ ] X-Content-Type-Options set to nosniff
- [ ] X-XSS-Protection enabled
- [ ] Referrer-Policy configured

**Implementation (Express.js with Helmet):**

```javascript
const helmet = require('helmet');

app.use(helmet({
  // HSTS
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  },

  // Content Security Policy
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.towncar.com"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },

  // Other headers
  frameguard: { action: 'deny' },
  noSniff: true,
  xssFilter: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));
```

**Verification:**
```bash
# Check security headers
curl -I https://api.towncar.com

# Expected headers:
# Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
# Content-Security-Policy: default-src 'self'...
# X-Frame-Options: DENY
# X-Content-Type-Options: nosniff
# X-XSS-Protection: 1; mode=block
```

### Input Validation

- [ ] All user inputs validated and sanitized
- [ ] Joi or similar validation library used
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (output encoding)
- [ ] File upload validation (type, size, content)
- [ ] Request size limits enforced

**Example Validation:**
```javascript
const Joi = require('joi');

// Input validation schema
const appointmentSchema = Joi.object({
  serviceId: Joi.string().uuid().required(),
  dateTime: Joi.date().iso().min('now').required(),
  notes: Joi.string().max(500).optional(),
});

// Validate input
const { error, value } = appointmentSchema.validate(req.body);
if (error) {
  return res.status(400).json({ error: error.details[0].message });
}
```

### Authentication & Authorization

- [ ] Strong password policy enforced (min 8 chars, complexity)
- [ ] Password hashing with bcrypt (12+ rounds)
- [ ] JWT tokens with short expiration (15 min access, 7 day refresh)
- [ ] Refresh token rotation implemented
- [ ] Failed login attempt limiting (5 attempts, 15 min lockout)
- [ ] Two-factor authentication available (optional)
- [ ] Role-based access control (RBAC) implemented

**Password Policy:**
```javascript
const passwordSchema = Joi.string()
  .min(8)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]/)
  .required()
  .messages({
    'string.pattern.base': 'Password must contain uppercase, lowercase, number, and special character'
  });
```

### Rate Limiting

- [ ] Global rate limiting enabled (100 req/15min)
- [ ] Stricter limits on auth endpoints (5 req/15min)
- [ ] Payment endpoint rate limiting (10 req/hour)
- [ ] IP-based rate limiting
- [ ] User-based rate limiting
- [ ] Rate limit headers included in responses

**Implementation:**
```javascript
const rateLimit = require('express-rate-limit');

// Global rate limiter
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests from this IP',
  standardHeaders: true,
  legacyHeaders: false,
});

// Auth rate limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true,
});

// Payment rate limiter
const paymentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
});

app.use('/api', globalLimiter);
app.use('/api/auth', authLimiter);
app.use('/api/payments', paymentLimiter);
```

### CORS Configuration

- [ ] CORS enabled with whitelist of allowed origins
- [ ] Credentials allowed only for trusted origins
- [ ] Allowed methods restricted to needed ones
- [ ] Preflight request caching configured

**Implementation:**
```javascript
const cors = require('cors');

const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'https://towncar.com',
      'https://www.towncar.com',
      'https://admin.towncar.com',
    ];

    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400, // 24 hours
};

app.use(cors(corsOptions));
```

### Dependency Security

- [ ] Regular npm audit runs
- [ ] Automated dependency updates (Dependabot)
- [ ] No known high/critical vulnerabilities
- [ ] Only necessary dependencies installed
- [ ] Lock file (package-lock.json) committed

**Security Checks:**
```bash
# Check for vulnerabilities
npm audit

# Fix automatically fixable vulnerabilities
npm audit fix

# Check for outdated packages
npm outdated

# Update dependencies
npm update
```

---

## Database Security

### PostgreSQL Hardening

- [ ] Database not publicly accessible
- [ ] Strong password for database user
- [ ] SSL/TLS encryption enforced for connections
- [ ] Least privilege database permissions
- [ ] Database user different from superuser
- [ ] Connection pooling configured
- [ ] Query logging enabled for auditing

**Connection String:**
```
postgresql://towncar_user:STRONG_PASSWORD@private-endpoint:5432/towncar_prod?sslmode=require
```

**User Permissions:**
```sql
-- Create dedicated application user
CREATE USER towncar_app WITH PASSWORD 'strong_password';

-- Grant only necessary permissions
GRANT CONNECT ON DATABASE towncar_prod TO towncar_app;
GRANT USAGE ON SCHEMA public TO towncar_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO towncar_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO towncar_app;

-- Revoke dangerous permissions
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON SCHEMA public FROM towncar_app;
GRANT USAGE ON SCHEMA public TO towncar_app;
```

### RDS Security

- [ ] Automated backups enabled (7-day retention minimum)
- [ ] Multi-AZ deployment enabled
- [ ] Encryption at rest enabled (KMS)
- [ ] Encryption in transit enforced (SSL)
- [ ] Enhanced monitoring enabled
- [ ] Automatic minor version upgrades enabled
- [ ] Deletion protection enabled

**Verification:**
```bash
# Check RDS configuration
aws rds describe-db-instances \
  --db-instance-identifier towncar-prod-db \
  --query 'DBInstances[0].{
    MultiAZ:MultiAZ,
    Encrypted:StorageEncrypted,
    BackupRetention:BackupRetentionPeriod,
    DeletionProtection:DeletionProtection
  }'
```

### SQL Injection Prevention

- [ ] Parameterized queries used everywhere
- [ ] ORM (Prisma) used for database operations
- [ ] Input validation before database queries
- [ ] No dynamic SQL construction with user input

**Prisma Example (Safe):**
```javascript
// Safe - parameterized query
const user = await prisma.user.findUnique({
  where: { email: userEmail }
});

// Safe - Prisma handles escaping
const users = await prisma.user.findMany({
  where: {
    name: { contains: searchTerm }
  }
});
```

---

## API Security

### Authentication

- [ ] JWT-based authentication implemented
- [ ] Bearer token in Authorization header
- [ ] Token expiration enforced (15 minutes)
- [ ] Refresh token mechanism implemented
- [ ] Token blacklist for logout
- [ ] API key authentication for server-to-server

**JWT Configuration:**
```javascript
const jwt = require('jsonwebtoken');

// Generate access token
const accessToken = jwt.sign(
  { userId: user.id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: '15m', issuer: 'towncar-api', audience: 'towncar-app' }
);

// Generate refresh token
const refreshToken = jwt.sign(
  { userId: user.id, type: 'refresh' },
  process.env.JWT_REFRESH_SECRET,
  { expiresIn: '7d' }
);
```

### Authorization

- [ ] Role-based access control (RBAC) implemented
- [ ] Resource-level permissions enforced
- [ ] User can only access their own data
- [ ] Admin endpoints properly protected
- [ ] Service provider endpoints restricted

**Middleware Example:**
```javascript
// Check authentication
const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await prisma.user.findUnique({ where: { id: decoded.userId } });

    if (!req.user) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Authentication failed' });
  }
};

// Check authorization
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};

// Usage
app.get('/api/admin/users', authenticate, authorize('ADMIN'), getUsers);
```

### API Versioning

- [ ] API versioning implemented (/api/v1/)
- [ ] Backward compatibility maintained
- [ ] Deprecation notices for old versions
- [ ] Version sunset policy documented

### Request/Response Security

- [ ] Request body size limited (10MB)
- [ ] JSON parsing with strict mode
- [ ] Sensitive data not logged
- [ ] Error messages don't leak information
- [ ] Stack traces hidden in production

**Configuration:**
```javascript
// Limit request body size
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Error handler
app.use((err, req, res, next) => {
  // Log error internally
  logger.error('Application error', { error: err, request: req });

  // Send sanitized error to client
  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production'
    ? 'An error occurred'
    : err.message;

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});
```

---

## Access Control

### IAM Policies (AWS)

- [ ] Least privilege principle applied
- [ ] Service-specific IAM roles created
- [ ] No hardcoded credentials in code
- [ ] IAM policies regularly audited
- [ ] MFA enabled for privileged accounts
- [ ] Access keys rotated regularly (90 days)

**Example IAM Policy:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::towncar-storage-prod/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "ssm:GetParameter",
        "ssm:GetParameters"
      ],
      "Resource": "arn:aws:ssm:us-east-1:*:parameter/towncar/prod/*"
    }
  ]
}
```

### SSH Access

- [ ] SSH key-based authentication only
- [ ] Password authentication disabled
- [ ] Root login disabled
- [ ] SSH keys unique per user
- [ ] Bastion host used for SSH access
- [ ] SSH access logged and audited

**SSH Configuration (/etc/ssh/sshd_config):**
```
PasswordAuthentication no
PubkeyAuthentication yes
PermitRootLogin no
AllowUsers ubuntu deployuser
MaxAuthTries 3
ClientAliveInterval 300
ClientAliveCountMax 2
```

### Secrets Management

- [ ] No secrets in code or version control
- [ ] AWS Secrets Manager or Parameter Store used
- [ ] Secrets rotated regularly
- [ ] Access to secrets logged
- [ ] Environment-specific secrets
- [ ] Secrets encrypted at rest

**Using AWS Parameter Store:**
```javascript
const AWS = require('aws-sdk');
const ssm = new AWS.SSM({ region: 'us-east-1' });

const getSecret = async (name) => {
  const params = {
    Name: `/towncar/prod/${name}`,
    WithDecryption: true
  };

  const result = await ssm.getParameter(params).promise();
  return result.Parameter.Value;
};

// Usage
const jwtSecret = await getSecret('jwt-secret');
const stripeKey = await getSecret('stripe-secret-key');
```

---

## Data Protection

### Encryption at Rest

- [ ] Database encryption enabled (RDS KMS)
- [ ] S3 bucket encryption enabled
- [ ] EBS volume encryption enabled
- [ ] Backup encryption enabled
- [ ] Customer-managed KMS keys used

**Verification:**
```bash
# Check RDS encryption
aws rds describe-db-instances \
  --db-instance-identifier towncar-prod-db \
  --query 'DBInstances[0].StorageEncrypted'

# Check S3 encryption
aws s3api get-bucket-encryption --bucket towncar-storage-prod

# Check EBS encryption
aws ec2 describe-volumes \
  --filters Name=encrypted,Values=false \
  --query 'Volumes[*].[VolumeId,Encrypted]'
```

### Encryption in Transit

- [ ] HTTPS enforced on all endpoints
- [ ] TLS 1.2+ for all connections
- [ ] Database connections use SSL
- [ ] Redis connections use TLS
- [ ] Internal service communication encrypted

### PII Protection

- [ ] PII identified and classified
- [ ] PII encrypted in database
- [ ] PII not logged
- [ ] PII access audited
- [ ] Data retention policy enforced
- [ ] Right to erasure implemented (GDPR)

**PII Fields:**
- Full name
- Email address
- Phone number
- Address
- Payment information
- Driver's license (if collected)

**Implementation:**
```javascript
// Encrypt PII before storing
const crypto = require('crypto');

const encryptPII = (data) => {
  const algorithm = 'aes-256-gcm';
  const key = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);

  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag();

  return {
    encrypted,
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex')
  };
};

// Don't log PII
logger.info('User login', {
  userId: user.id,
  // Don't log: user.email, user.phone
});
```

### Payment Security (PCI DSS)

- [ ] Stripe handles all payment processing (SAQ A compliance)
- [ ] No card data stored in database
- [ ] Payment forms use Stripe Elements
- [ ] Webhook signatures verified
- [ ] PCI DSS self-assessment completed annually

**Stripe Integration:**
```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Create payment intent (no card data touches server)
const paymentIntent = await stripe.paymentIntents.create({
  amount: 5000,
  currency: 'usd',
  customer: stripeCustomerId,
  metadata: { appointmentId: appointment.id }
});

// Verify webhook signature
const signature = req.headers['stripe-signature'];
const event = stripe.webhooks.constructEvent(
  req.body,
  signature,
  process.env.STRIPE_WEBHOOK_SECRET
);
```

---

## Monitoring & Auditing

### Security Monitoring

- [ ] Failed login attempts monitored
- [ ] Unusual API activity detected
- [ ] AWS CloudTrail enabled
- [ ] VPC Flow Logs enabled
- [ ] GuardDuty enabled (optional)
- [ ] Security Hub enabled (optional)

### Audit Logging

- [ ] All authentication events logged
- [ ] All authorization failures logged
- [ ] Data access logged (especially PII)
- [ ] Configuration changes logged
- [ ] Admin actions logged
- [ ] Logs retained for 90 days minimum

**Audit Log Example:**
```javascript
const auditLog = async (event, user, details) => {
  await prisma.auditLog.create({
    data: {
      event,
      userId: user.id,
      ip: details.ip,
      userAgent: details.userAgent,
      details: JSON.stringify(details),
      timestamp: new Date()
    }
  });

  logger.info('Audit event', { event, userId: user.id, details });
};

// Usage
await auditLog('LOGIN_SUCCESS', user, { ip: req.ip, userAgent: req.get('user-agent') });
await auditLog('PASSWORD_CHANGE', user, { ip: req.ip });
await auditLog('DATA_ACCESS', user, { resource: 'user-profile', resourceId: targetUserId });
```

### Security Alerts

- [ ] Alert on multiple failed logins
- [ ] Alert on unusual data access patterns
- [ ] Alert on security group changes
- [ ] Alert on IAM policy changes
- [ ] Alert on SSL certificate expiration

**CloudWatch Alarm Example:**
```bash
# Alert on failed login attempts
aws cloudwatch put-metric-alarm \
  --alarm-name towncar-failed-logins \
  --alarm-description "Alert on multiple failed login attempts" \
  --metric-name FailedLoginAttempts \
  --namespace TownCar/Security \
  --statistic Sum \
  --period 300 \
  --evaluation-periods 1 \
  --threshold 10 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions arn:aws:sns:us-east-1:123456789012:security-alerts
```

---

## Compliance

### GDPR Compliance

- [ ] Privacy policy published
- [ ] Cookie consent implemented
- [ ] Data processing agreement with third parties
- [ ] Right to access implemented
- [ ] Right to erasure implemented
- [ ] Right to data portability implemented
- [ ] Data breach notification procedure

**Data Subject Rights:**
```javascript
// Right to access - Export user data
router.get('/api/users/me/export', authenticate, async (req, res) => {
  const userData = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: {
      appointments: true,
      payments: true,
      notifications: true
    }
  });

  res.json(userData);
});

// Right to erasure - Delete user data
router.delete('/api/users/me', authenticate, async (req, res) => {
  // Anonymize instead of hard delete
  await prisma.user.update({
    where: { id: req.user.id },
    data: {
      email: `deleted_${req.user.id}@deleted.com`,
      phone: null,
      name: 'Deleted User',
      deletedAt: new Date()
    }
  });

  res.json({ message: 'Account deleted successfully' });
});
```

### Data Retention

- [ ] Data retention policy documented
- [ ] Automatic data deletion implemented
- [ ] Backups follow retention policy
- [ ] Logs retained for compliance period

**Retention Policy:**
- Active user data: Indefinite (while account active)
- Deleted user data: 30 days
- Audit logs: 90 days
- Application logs: 30 days
- Database backups: 30 days
- Payment records: 7 years (tax compliance)

---

## Security Incident Response

### Incident Response Plan

**Phases:**
1. **Detection** - Identify potential security incident
2. **Containment** - Isolate affected systems
3. **Eradication** - Remove threat
4. **Recovery** - Restore systems
5. **Lessons Learned** - Post-incident review

### Incident Types

#### Data Breach

**Response Steps:**
1. Isolate affected systems immediately
2. Assess scope of breach (what data, how many users)
3. Preserve evidence (logs, snapshots)
4. Notify security team and management
5. Notify affected users (within 72 hours for GDPR)
6. Notify authorities if required
7. Conduct post-incident analysis

#### Unauthorized Access

**Response Steps:**
1. Disable compromised accounts
2. Review access logs
3. Change affected credentials
4. Check for data exfiltration
5. Identify attack vector
6. Patch vulnerability
7. Monitor for further attempts

#### DDoS Attack

**Response Steps:**
1. Enable AWS Shield (if not already)
2. Analyze attack pattern
3. Implement WAF rules
4. Scale infrastructure if needed
5. Contact AWS support
6. Notify users of potential outage

### Security Contacts

| Incident Type | Contact | Response Time |
|---------------|---------|---------------|
| Data Breach | security@towncar.com | Immediate |
| Unauthorized Access | security@towncar.com | < 1 hour |
| DDoS Attack | devops@towncar.com | < 30 minutes |
| Vulnerability Report | security@towncar.com | < 24 hours |

---

## Security Checklist Summary

### Critical (Must Have)

- [ ] HTTPS enforced everywhere
- [ ] Database not publicly accessible
- [ ] Strong password policy
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention
- [ ] XSS prevention
- [ ] CSRF protection
- [ ] Rate limiting enabled
- [ ] Security headers configured
- [ ] No secrets in code
- [ ] Encryption at rest (database, S3)
- [ ] Encryption in transit (TLS 1.2+)
- [ ] Backup encryption
- [ ] MFA for admin accounts
- [ ] Audit logging enabled

### Important (Should Have)

- [ ] WAF enabled
- [ ] Security groups restrictive
- [ ] IAM least privilege
- [ ] Automated security updates
- [ ] Dependency vulnerability scanning
- [ ] Failed login monitoring
- [ ] Access logging
- [ ] Incident response plan
- [ ] Regular security audits
- [ ] Penetration testing annually

### Recommended (Nice to Have)

- [ ] Bug bounty program
- [ ] Security training for team
- [ ] Third-party security audit
- [ ] Compliance certifications
- [ ] Advanced threat detection (GuardDuty)

---

## Security Testing

### Automated Testing

```bash
# Run security audit
npm audit

# Check for vulnerable dependencies
npx snyk test

# Run OWASP ZAP scan
docker run -t owasp/zap2docker-stable zap-baseline.py -t https://api.towncar.com

# Check SSL configuration
nmap --script ssl-enum-ciphers -p 443 api.towncar.com
```

### Manual Testing

- [ ] Test authentication bypass
- [ ] Test authorization flaws
- [ ] Test SQL injection
- [ ] Test XSS vulnerabilities
- [ ] Test CSRF protection
- [ ] Test rate limiting
- [ ] Test file upload validation
- [ ] Test API error handling

### Penetration Testing

- Schedule annual penetration test
- Use reputable security firm
- Test all critical components
- Fix identified vulnerabilities
- Re-test after fixes

---

## Resources

### Security Tools

- **OWASP ZAP** - Web application security testing
- **Snyk** - Dependency vulnerability scanning
- **npm audit** - Node.js security auditing
- **AWS Security Hub** - Centralized security findings
- **AWS GuardDuty** - Threat detection
- **Sentry** - Error tracking and security monitoring

### Security Resources

- OWASP Top 10: https://owasp.org/www-project-top-ten/
- AWS Security Best Practices: https://aws.amazon.com/security/best-practices/
- Node.js Security Best Practices: https://nodejs.org/en/docs/guides/security/
- GDPR Compliance: https://gdpr.eu/

---

**Document Version:** 1.0.0
**Last Security Review:** 2025-10-30
**Next Security Review:** 2026-01-30
**Last Penetration Test:** TBD
**Next Penetration Test:** TBD
