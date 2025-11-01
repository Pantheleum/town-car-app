# Production Deployment Checklist

**Project:** Town Car Application
**Version:** 1.0.0
**Deployment Date:** _______________
**Deployed By:** _______________

---

## Pre-Deployment (1 Week Before)

### Code Quality

- [ ] All features completed and merged to main branch
- [ ] Code review completed for all changes
- [ ] All unit tests passing (100% critical paths)
- [ ] Integration tests passing
- [ ] E2E tests passing
- [ ] No high/critical security vulnerabilities (`npm audit`)
- [ ] Code coverage > 80%
- [ ] Linting passes with no errors
- [ ] Performance tests passed

**Verification:**
```bash
npm test
npm run lint
npm audit --production
```

### Documentation

- [ ] API documentation updated
- [ ] README updated
- [ ] Environment variables documented
- [ ] Deployment procedures documented
- [ ] Troubleshooting guide updated
- [ ] Change log updated

### Database

- [ ] Database migrations tested in staging
- [ ] Migration rollback plan prepared
- [ ] Database backup tested and verified
- [ ] Data seeding scripts ready (if needed)
- [ ] Database performance optimized

**Verification:**
```bash
npx prisma migrate deploy --preview-feature
npx prisma migrate resolve --rolled-back <migration>
```

### Infrastructure

- [ ] Production environment provisioned (AWS)
- [ ] VPC and subnets configured
- [ ] Security groups configured
- [ ] RDS database created and configured
- [ ] ElastiCache Redis created
- [ ] S3 buckets created
- [ ] CloudFront distribution configured
- [ ] Load balancer configured
- [ ] SSL certificates installed
- [ ] Domain configured (DNS)

**Verification:**
```bash
terraform plan
aws rds describe-db-instances
aws elbv2 describe-load-balancers
```

### Configuration

- [ ] Production environment variables set
- [ ] All secrets stored securely (AWS Secrets Manager)
- [ ] Stripe live keys configured
- [ ] Firebase production project setup
- [ ] Twilio production credentials set
- [ ] SendGrid production configured
- [ ] AWS credentials configured
- [ ] Sentry DSN configured

**Verification:**
```bash
aws ssm get-parameters-by-path --path "/towncar/prod" --query "Parameters[*].Name"
```

### Third-Party Services

- [ ] Stripe account verified and activated
- [ ] Firebase production project created
- [ ] Twilio phone number purchased
- [ ] SendGrid sender identity verified
- [ ] AWS account limits increased if needed
- [ ] Sentry project created

### Mobile Apps

- [ ] Customer app built for production
- [ ] Admin app built for production
- [ ] API endpoints updated to production URLs
- [ ] Firebase configuration updated
- [ ] App signing keys configured
- [ ] App store listings prepared
- [ ] Screenshots and descriptions ready

**Verification:**
```bash
./scripts/deploy-mobile.sh all all
```

### Monitoring & Logging

- [ ] Sentry error tracking configured
- [ ] CloudWatch Logs configured
- [ ] CloudWatch Metrics configured
- [ ] CloudWatch Alarms created
- [ ] Uptime monitoring configured (Pingdom/UptimeRobot)
- [ ] Log retention policies set
- [ ] Dashboards created

### Security

- [ ] Security audit completed
- [ ] Penetration testing completed (if required)
- [ ] SSL certificate valid and configured
- [ ] HTTPS enforced on all endpoints
- [ ] Security headers configured
- [ ] Rate limiting enabled
- [ ] CORS configured properly
- [ ] WAF rules configured
- [ ] No hardcoded secrets in code
- [ ] Database not publicly accessible

**Verification:**
```bash
# SSL test
https://www.ssllabs.com/ssltest/analyze.html?d=api.towncar.com

# Security headers
curl -I https://api.towncar.com
```

### Backup & Recovery

- [ ] Automated backups configured
- [ ] Backup verification script created
- [ ] Restore procedure tested
- [ ] Disaster recovery plan documented
- [ ] RDS automated backups enabled (7 days)
- [ ] S3 versioning enabled
- [ ] Cross-region replication configured

**Verification:**
```bash
aws rds describe-db-instances --query 'DBInstances[0].BackupRetentionPeriod'
./scripts/backup/verify-backups.sh
```

---

## Deployment Day (T-2 Hours)

### Team Preparation

- [ ] Deployment team briefed
- [ ] Roles and responsibilities assigned
- [ ] Communication channels established (Slack)
- [ ] Rollback plan reviewed
- [ ] Emergency contacts verified
- [ ] Support team on standby

### Pre-Deployment Verification

- [ ] All team members available
- [ ] Production environment accessible
- [ ] Deployment scripts tested
- [ ] Health check endpoint working in staging
- [ ] Database connection tested
- [ ] External API integrations tested

**Verification:**
```bash
curl https://staging-api.towncar.com/health
psql "$DATABASE_URL" -c "SELECT 1;"
```

---

## Deployment (T-1 Hour)

### Final Backup

- [ ] Create database snapshot
- [ ] Backup current application code
- [ ] Backup configuration files
- [ ] Document current state

**Commands:**
```bash
# Create RDS snapshot
aws rds create-db-snapshot \
  --db-instance-identifier towncar-prod-db \
  --db-snapshot-identifier pre-deployment-$(date +%Y%m%d-%H%M%S)

# Backup current code
cd /var/www/towncar-api
git rev-parse HEAD > DEPLOYED_VERSION
tar -czf backup-$(date +%Y%m%d-%H%M%S).tar.gz .
```

### Enable Maintenance Mode (if needed)

- [ ] Maintenance mode enabled
- [ ] Users notified of downtime
- [ ] Status page updated

**Commands:**
```bash
# Set maintenance mode
aws ssm put-parameter \
  --name "/towncar/prod/maintenance-mode" \
  --value "true" \
  --overwrite

pm2 restart towncar-api
```

---

## Deployment (T-0)

### Backend Deployment

- [ ] Pull latest code from main branch
- [ ] Install production dependencies
- [ ] Generate Prisma client
- [ ] Run database migrations
- [ ] Deploy application
- [ ] Restart application services

**Commands:**
```bash
# Run deployment script
cd town-car-backend
./scripts/deploy/deploy-backend.sh production
```

**Manual Steps:**
```bash
# 1. Pull code
git checkout main
git pull origin main

# 2. Install dependencies
npm ci --production

# 3. Generate Prisma client
npx prisma generate

# 4. Run migrations
npx prisma migrate deploy

# 5. Restart application
pm2 restart towncar-api

# 6. Monitor logs
pm2 logs towncar-api
```

### Disable Maintenance Mode

- [ ] Maintenance mode disabled
- [ ] Application accepting requests

**Commands:**
```bash
aws ssm put-parameter \
  --name "/towncar/prod/maintenance-mode" \
  --value "false" \
  --overwrite

pm2 restart towncar-api
```

### Smoke Tests

- [ ] Health endpoint responding
- [ ] Database connectivity working
- [ ] Redis cache accessible
- [ ] Authentication working
- [ ] Critical API endpoints working

**Commands:**
```bash
# Health check
curl https://api.towncar.com/health

# Test authentication
curl -X POST https://api.towncar.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone":"+1234567890","password":"testpass"}'

# Test protected endpoint
curl https://api.towncar.com/api/v1/appointments \
  -H "Authorization: Bearer $TOKEN"

# Test services
curl https://api.towncar.com/api/v1/services
```

---

## Post-Deployment (T+1 Hour)

### Monitoring

- [ ] Monitor error rates (Sentry)
- [ ] Monitor API response times
- [ ] Monitor server resources (CPU, memory)
- [ ] Monitor database performance
- [ ] Monitor external API calls
- [ ] Check CloudWatch alarms (no critical alarms)

**Dashboards to Check:**
- Sentry: https://sentry.io/organizations/towncar
- CloudWatch: AWS Console
- Application logs: `pm2 logs towncar-api`

### Testing

- [ ] User registration working
- [ ] User login working
- [ ] Appointment booking working
- [ ] Payment processing working
- [ ] Notifications sending (push, SMS, email)
- [ ] File uploads working
- [ ] Admin functions working

### Verification

- [ ] No critical errors in logs
- [ ] API response times < 200ms average
- [ ] Database connections normal
- [ ] Cache hit rate acceptable
- [ ] All integrations working

**Queries:**
```bash
# Check error rate
curl https://api.towncar.com/api/v1/health/stats

# Check database
psql "$DATABASE_URL" -c "SELECT COUNT(*) FROM users;"

# Check Redis
redis-cli -h $REDIS_HOST info stats
```

---

## Post-Deployment (T+4 Hours)

### System Health

- [ ] No degradation in performance
- [ ] Error rates normal
- [ ] No memory leaks detected
- [ ] Database performance stable
- [ ] User feedback positive

### Communication

- [ ] Deployment success announced to team
- [ ] Users notified of new features
- [ ] Status page updated
- [ ] Documentation published

---

## Post-Deployment (T+24 Hours)

### Monitoring Review

- [ ] Review 24-hour metrics
- [ ] Check for any anomalies
- [ ] Review user feedback
- [ ] Check crash reports
- [ ] Analyze usage patterns

### Final Verification

- [ ] All features working as expected
- [ ] No critical bugs reported
- [ ] Performance within acceptable limits
- [ ] Security scan passed
- [ ] Backup completed successfully

### Team Retrospective

- [ ] Schedule deployment retrospective
- [ ] Document lessons learned
- [ ] Update deployment procedures
- [ ] Identify improvements

---

## Mobile App Deployment

### Google Play Store

- [ ] Build signed APK/AAB
- [ ] Test on physical devices
- [ ] Upload to Google Play Console
- [ ] Fill in release notes
- [ ] Submit for review
- [ ] Monitor review status

**Timeline:** 1-3 days for review

### Apple App Store

- [ ] Build and archive in Xcode
- [ ] Test on physical devices
- [ ] Upload to App Store Connect
- [ ] Fill in app information
- [ ] Add screenshots
- [ ] Submit for review
- [ ] Monitor review status

**Timeline:** 1-3 days for review

### Post-Release

- [ ] Monitor crash reports (Firebase Crashlytics)
- [ ] Track analytics (Firebase Analytics)
- [ ] Monitor user reviews
- [ ] Respond to user feedback
- [ ] Prepare hotfix if needed

---

## Rollback Procedure

### When to Rollback

- Critical bug affecting all users
- Data corruption detected
- Security vulnerability discovered
- System instability
- Performance degradation > 50%

### Rollback Steps

1. **Stop Application** (1 min)
   ```bash
   pm2 stop towncar-api
   ```

2. **Restore Code** (5 min)
   ```bash
   cd /var/www/towncar-api
   git checkout <previous-commit>
   npm ci --production
   ```

3. **Rollback Database** (if needed) (20 min)
   ```bash
   # Resolve migration as rolled back
   npx prisma migrate resolve --rolled-back <migration-name>

   # Or restore from snapshot
   aws rds restore-db-instance-from-db-snapshot \
     --db-instance-identifier towncar-prod-db-restored \
     --db-snapshot-identifier pre-deployment-xxxxx
   ```

4. **Restart Application** (1 min)
   ```bash
   pm2 start towncar-api
   ```

5. **Verify Rollback** (5 min)
   ```bash
   curl https://api.towncar.com/health
   pm2 logs towncar-api
   ```

6. **Communicate** (ongoing)
   - Notify team of rollback
   - Update status page
   - Notify users if needed

---

## Sign-Off

### Deployment Team

- [ ] Backend deployed successfully: _________________ (Signature/Date)
- [ ] Mobile apps submitted: _________________ (Signature/Date)
- [ ] Monitoring verified: _________________ (Signature/Date)
- [ ] Security verified: _________________ (Signature/Date)

### Stakeholder Approval

- [ ] Technical Lead: _________________ (Signature/Date)
- [ ] Product Manager: _________________ (Signature/Date)
- [ ] QA Lead: _________________ (Signature/Date)

### Go-Live Confirmation

- [ ] Production deployment complete: _________________ (Signature/Date)
- [ ] All systems operational: _________________ (Signature/Date)
- [ ] Documentation updated: _________________ (Signature/Date)

---

## Notes & Issues

**Issues Encountered:**
```
[Record any issues encountered during deployment]




```

**Resolutions:**
```
[Document how issues were resolved]




```

**Lessons Learned:**
```
[Document lessons learned for future deployments]




```

---

**Deployment Version:** 1.0.0
**Deployment Date:** _______________
**Deployment Duration:** _______________ hours
**Downtime:** _______________ minutes
**Status:** ☐ Success ☐ Partial ☐ Failed ☐ Rolled Back

---

**Document Version:** 1.0.0
**Last Updated:** 2025-10-30
