# Town Car - Production Support Guide

## Quick Reference

### Critical Commands
```bash
# Check API health
curl https://api.towncar.com/health

# Check application status
ssh api.towncar.com "pm2 status"

# View live logs
ssh api.towncar.com "pm2 logs --lines 100"

# Restart application
ssh api.towncar.com "pm2 reload all"

# Database query
psql $DATABASE_URL -c "SELECT COUNT(*) FROM users;"
```

### Emergency Contacts
- **On-Call Engineer**: [Phone]
- **DevOps Lead**: [Phone]
- **CTO**: [Phone]
- **AWS Support**: 1-800-XXX-XXXX

---

## Common Issues and Solutions

### Issue: API Not Responding

**Symptoms**:
- HTTP 502/503/504 errors
- Request timeouts
- Health check failures

**Diagnosis**:
```bash
# Check if application is running
ssh api.towncar.com "pm2 status"

# Check server resources
ssh api.towncar.com "top"
ssh api.towncar.com "df -h"

# Check nginx status
ssh api.towncar.com "sudo systemctl status nginx"

# Check logs
ssh api.towncar.com "pm2 logs --lines 50"
```

**Solutions**:

1. **Application Crashed**
   ```bash
   ssh api.towncar.com "pm2 restart all"
   ```

2. **Out of Memory**
   ```bash
   # Check memory usage
   ssh api.towncar.com "free -h"

   # Clear Redis cache if needed
   redis-cli -h $REDIS_HOST FLUSHDB

   # Restart with more memory
   ssh api.towncar.com "pm2 restart all --max-memory-restart 2G"
   ```

3. **High CPU Usage**
   ```bash
   # Check processes
   ssh api.towncar.com "top -n 1 -b | head -20"

   # Scale horizontally (add more instances)
   pm2 scale towncar-api +2
   ```

4. **Disk Full**
   ```bash
   # Check disk usage
   ssh api.towncar.com "df -h"

   # Clean old logs
   ssh api.towncar.com "pm2 flush"
   ssh api.towncar.com "sudo journalctl --vacuum-time=7d"

   # Clean old files
   ssh api.towncar.com "find /tmp -type f -atime +7 -delete"
   ```

---

### Issue: Database Connection Errors

**Symptoms**:
- "Connection refused" errors
- "Too many connections" errors
- Slow queries

**Diagnosis**:
```bash
# Check database status
aws rds describe-db-instances --db-instance-identifier towncar-prod-db

# Check connections
psql $DATABASE_URL -c "SELECT count(*) FROM pg_stat_activity;"

# Check slow queries
psql $DATABASE_URL -c "SELECT pid, age(clock_timestamp(), query_start), usename, query
FROM pg_stat_activity
WHERE query != '<IDLE>' AND query NOT ILIKE '%pg_stat_activity%'
ORDER BY query_start DESC;"
```

**Solutions**:

1. **Too Many Connections**
   ```bash
   # Check connection pool settings
   # Increase max_connections in RDS parameter group
   aws rds modify-db-parameter-group \
     --db-parameter-group-name towncar-prod \
     --parameters "ParameterName=max_connections,ParameterValue=200,ApplyMethod=immediate"

   # Kill idle connections
   psql $DATABASE_URL -c "SELECT pg_terminate_backend(pid)
   FROM pg_stat_activity
   WHERE state = 'idle' AND age(clock_timestamp(), query_start) > interval '5 minutes';"
   ```

2. **Slow Queries**
   ```bash
   # Identify slow queries
   psql $DATABASE_URL -c "SELECT query, calls, total_time, mean_time
   FROM pg_stat_statements
   ORDER BY mean_time DESC
   LIMIT 10;"

   # Kill long-running query
   psql $DATABASE_URL -c "SELECT pg_terminate_backend(<PID>);"

   # Update statistics
   psql $DATABASE_URL -c "ANALYZE;"
   ```

3. **Database Down**
   ```bash
   # Check RDS instance
   aws rds describe-db-instances --db-instance-identifier towncar-prod-db

   # Reboot if needed
   aws rds reboot-db-instance --db-instance-identifier towncar-prod-db

   # Restore from snapshot if corrupted
   # See DISASTER_RECOVERY_PLAN.md
   ```

---

### Issue: Redis Connection Errors

**Symptoms**:
- "Connection refused" errors
- Cache misses
- Session errors

**Diagnosis**:
```bash
# Check Redis status
redis-cli -h $REDIS_HOST ping

# Check Redis info
redis-cli -h $REDIS_HOST info

# Check memory usage
redis-cli -h $REDIS_HOST info memory
```

**Solutions**:

1. **Redis Connection Failed**
   ```bash
   # Check ElastiCache status
   aws elasticache describe-cache-clusters --cache-cluster-id towncar-prod-redis

   # Restart node if needed
   aws elasticache reboot-cache-cluster --cache-cluster-id towncar-prod-redis
   ```

2. **Redis Memory Full**
   ```bash
   # Check memory
   redis-cli -h $REDIS_HOST info memory

   # Clear cache
   redis-cli -h $REDIS_HOST FLUSHDB

   # Or increase memory
   # Modify ElastiCache node type via AWS Console
   ```

3. **Cache Performance Issues**
   ```bash
   # Check hit rate
   redis-cli -h $REDIS_HOST info stats | grep hits

   # Monitor slow commands
   redis-cli -h $REDIS_HOST slowlog get 10

   # Review cache keys
   redis-cli -h $REDIS_HOST --scan --pattern '*'
   ```

---

### Issue: Payment Processing Failures

**Symptoms**:
- Payment declined errors
- Stripe webhook failures
- Payment status not updating

**Diagnosis**:
```bash
# Check Stripe logs
# Visit: https://dashboard.stripe.com/logs

# Check webhook status
curl https://api.towncar.com/webhooks/stripe/status

# Check database for pending payments
psql $DATABASE_URL -c "SELECT * FROM payments WHERE status = 'pending' ORDER BY created_at DESC LIMIT 10;"
```

**Solutions**:

1. **Webhook Not Received**
   ```bash
   # Verify webhook endpoint
   curl https://api.towncar.com/webhooks/stripe

   # Check webhook secret
   # Ensure STRIPE_WEBHOOK_SECRET matches Stripe dashboard

   # Resend webhook from Stripe dashboard
   # Visit: https://dashboard.stripe.com/webhooks
   ```

2. **Payment Stuck in Pending**
   ```bash
   # Check payment status in Stripe
   # Visit: https://dashboard.stripe.com/payments

   # Update payment status manually if needed
   psql $DATABASE_URL -c "UPDATE payments SET status = 'completed' WHERE id = '<PAYMENT_ID>';"

   # Trigger webhook manually
   curl -X POST https://api.towncar.com/webhooks/stripe \
     -H "Content-Type: application/json" \
     -d '{"id": "evt_xxxxx", "type": "payment_intent.succeeded"}'
   ```

3. **Stripe API Errors**
   ```bash
   # Check Stripe API status
   # Visit: https://status.stripe.com

   # Verify API keys
   echo $STRIPE_SECRET_KEY

   # Test API connection
   curl https://api.stripe.com/v1/charges/test \
     -u $STRIPE_SECRET_KEY:
   ```

---

### Issue: Push Notifications Not Sending

**Symptoms**:
- Users not receiving notifications
- FCM errors in logs
- High notification failure rate

**Diagnosis**:
```bash
# Check Firebase logs
# Visit: https://console.firebase.google.com

# Check FCM token validity
psql $DATABASE_URL -c "SELECT COUNT(*) FROM device_tokens WHERE updated_at < NOW() - INTERVAL '30 days';"

# Check application logs
ssh api.towncar.com "pm2 logs | grep 'FCM'"
```

**Solutions**:

1. **FCM Credentials Invalid**
   ```bash
   # Verify Firebase credentials
   cat .env.production | grep FIREBASE

   # Re-download service account key from Firebase Console
   # Update FIREBASE_PRIVATE_KEY in .env.production

   # Restart application
   pm2 reload all
   ```

2. **Invalid Device Tokens**
   ```bash
   # Clean old tokens
   psql $DATABASE_URL -c "DELETE FROM device_tokens WHERE updated_at < NOW() - INTERVAL '90 days';"

   # Update token on next app launch
   # Users will automatically re-register token
   ```

3. **FCM Quota Exceeded**
   ```bash
   # Check Firebase Console for quota limits
   # Upgrade Firebase plan if needed
   # Implement notification batching
   ```

---

### Issue: High Error Rate

**Symptoms**:
- Sentry alerts
- Increased 5XX errors
- User complaints

**Diagnosis**:
```bash
# Check Sentry dashboard
# Visit: https://sentry.io/organizations/towncar/issues/

# Check error logs
ssh api.towncar.com "pm2 logs --err --lines 100"

# Check error rate in CloudWatch
aws cloudwatch get-metric-statistics \
  --namespace AWS/ApplicationELB \
  --metric-name HTTPCode_Target_5XX_Count \
  --start-time 2025-10-30T00:00:00Z \
  --end-time 2025-10-30T23:59:59Z \
  --period 3600 \
  --statistics Sum
```

**Solutions**:

1. **Application Errors**
   ```bash
   # Review error details in Sentry
   # Fix code issue
   # Deploy hotfix

   # Temporary: Increase error threshold
   # Long-term: Fix root cause
   ```

2. **Dependency Errors**
   ```bash
   # Check third-party service status
   # Stripe: https://status.stripe.com
   # Twilio: https://status.twilio.com
   # AWS: https://status.aws.amazon.com

   # Implement retry logic
   # Add circuit breaker pattern
   ```

---

## Debugging Procedures

### Reading Logs

**Application Logs**
```bash
# Real-time logs
ssh api.towncar.com "pm2 logs"

# Last 100 lines
ssh api.towncar.com "pm2 logs --lines 100"

# Filter by process
ssh api.towncar.com "pm2 logs towncar-api"

# Search logs
ssh api.towncar.com "pm2 logs | grep ERROR"
```

**Nginx Logs**
```bash
# Access logs
ssh api.towncar.com "sudo tail -f /var/log/nginx/access.log"

# Error logs
ssh api.towncar.com "sudo tail -f /var/log/nginx/error.log"

# Search for specific IP
ssh api.towncar.com "sudo grep '192.168.1.1' /var/log/nginx/access.log"
```

**Database Logs**
```bash
# RDS logs
aws rds describe-db-log-files --db-instance-identifier towncar-prod-db

# Download log file
aws rds download-db-log-file-portion \
  --db-instance-identifier towncar-prod-db \
  --log-file-name error/postgresql.log.2025-10-30-00
```

**CloudWatch Logs**
```bash
# View log streams
aws logs describe-log-streams --log-group-name /aws/towncar/api

# Tail logs
aws logs tail /aws/towncar/api --follow

# Search logs
aws logs filter-log-events \
  --log-group-name /aws/towncar/api \
  --filter-pattern "ERROR"
```

---

### Performance Debugging

**Check API Response Time**
```bash
# Single request
time curl https://api.towncar.com/api/v1/bookings

# Load test
ab -n 1000 -c 10 https://api.towncar.com/health

# Detailed timing
curl -w "@curl-format.txt" -o /dev/null -s https://api.towncar.com/api/v1/bookings
```

**Check Database Performance**
```bash
# Active queries
psql $DATABASE_URL -c "SELECT * FROM pg_stat_activity WHERE state = 'active';"

# Slow queries
psql $DATABASE_URL -c "SELECT query, calls, total_time, mean_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;"

# Table sizes
psql $DATABASE_URL -c "SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
LIMIT 10;"
```

**Check Memory Usage**
```bash
# Server memory
ssh api.towncar.com "free -h"

# Application memory
ssh api.towncar.com "pm2 info towncar-api"

# Memory by process
ssh api.towncar.com "ps aux --sort=-%mem | head -10"
```

---

## Restart Procedures

### Application Restart
```bash
# Graceful reload (zero downtime)
ssh api.towncar.com "pm2 reload all"

# Hard restart
ssh api.towncar.com "pm2 restart all"

# Restart specific process
ssh api.towncar.com "pm2 restart towncar-api"
```

### Nginx Restart
```bash
# Test configuration
ssh api.towncar.com "sudo nginx -t"

# Reload configuration
ssh api.towncar.com "sudo systemctl reload nginx"

# Full restart
ssh api.towncar.com "sudo systemctl restart nginx"
```

### Database Restart
```bash
# Reboot RDS instance (causes downtime!)
aws rds reboot-db-instance --db-instance-identifier towncar-prod-db

# Wait for reboot
aws rds wait db-instance-available --db-instance-identifier towncar-prod-db
```

### Redis Restart
```bash
# Reboot ElastiCache node (causes downtime!)
aws elasticache reboot-cache-cluster --cache-cluster-id towncar-prod-redis
```

---

## Database Access

### Connect to Production Database
```bash
# Using connection string
psql $DATABASE_URL

# Or with explicit parameters
psql -h towncar-prod-db.xxxxx.us-east-1.rds.amazonaws.com \
     -U towncar_user \
     -d towncar_prod
```

### Common Database Queries

**User Statistics**
```sql
-- Total users
SELECT COUNT(*) FROM users;

-- New users today
SELECT COUNT(*) FROM users WHERE created_at >= CURRENT_DATE;

-- Users by role
SELECT role, COUNT(*) FROM users GROUP BY role;
```

**Booking Statistics**
```sql
-- Total bookings
SELECT COUNT(*) FROM bookings;

-- Bookings by status
SELECT status, COUNT(*) FROM bookings GROUP BY status;

-- Today's bookings
SELECT COUNT(*) FROM bookings WHERE created_at >= CURRENT_DATE;

-- Revenue today
SELECT SUM(total_amount) FROM bookings WHERE created_at >= CURRENT_DATE AND status = 'completed';
```

**Performance Queries**
```sql
-- Slow queries
SELECT query, calls, total_time, mean_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;

-- Table sizes
SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Index usage
SELECT schemaname, tablename, indexname, idx_scan
FROM pg_stat_user_indexes
ORDER BY idx_scan ASC;
```

---

## Emergency Procedures

### Complete System Failure

1. **Assess Situation**
   - Check AWS Status: https://status.aws.amazon.com
   - Check service dependencies
   - Determine scope of failure

2. **Activate Incident Response**
   - Notify on-call team
   - Create incident ticket
   - Update status page

3. **Execute Recovery**
   - Follow DISASTER_RECOVERY_PLAN.md
   - Document all actions
   - Keep stakeholders informed

4. **Post-Incident**
   - Write post-mortem
   - Update documentation
   - Implement preventive measures

---

### Security Incident

1. **Immediate Actions**
   - Isolate affected systems
   - Preserve evidence
   - Change compromised credentials

2. **Notification**
   - Notify security team
   - Notify management
   - Contact law enforcement if needed

3. **Investigation**
   - Review access logs
   - Identify breach source
   - Assess data exposure

4. **Remediation**
   - Patch vulnerabilities
   - Reset all passwords
   - Update security measures

5. **Communication**
   - Notify affected users (if required by law)
   - Update security policies
   - Document incident

---

## Escalation Paths

### Level 1: On-Call Engineer
**Response Time**: Immediate
**Handles**: All incidents initially

### Level 2: Team Lead
**Response Time**: 15 minutes
**Escalate if**:
- Not resolved in 30 minutes
- Requires architectural decisions
- Multiple systems affected

### Level 3: Engineering Manager
**Response Time**: 30 minutes
**Escalate if**:
- Not resolved in 1 hour
- Requires significant resources
- Business impact high

### Level 4: CTO
**Response Time**: 1 hour
**Escalate if**:
- Complete outage > 2 hours
- Data breach suspected
- Major business impact

---

## Maintenance Windows

### Scheduled Maintenance
**When**: Tuesdays, 2:00 AM - 4:00 AM Local Time
**Notification**: 48 hours in advance
**Communication**: Email, status page, in-app

### Maintenance Procedures
1. Notify users 48 hours before
2. Update status page
3. Enable maintenance mode
4. Perform maintenance
5. Test thoroughly
6. Disable maintenance mode
7. Update status page
8. Notify users of completion

---

## Monitoring Dashboards

### CloudWatch Dashboard
**URL**: https://console.aws.amazon.com/cloudwatch/
**What to Monitor**:
- API response time
- Error rate
- Database connections
- CPU/Memory usage

### Sentry Dashboard
**URL**: https://sentry.io/organizations/towncar/
**What to Monitor**:
- Error frequency
- Error types
- Affected users
- Release health

### UptimeRobot Dashboard
**URL**: https://uptimerobot.com/dashboard
**What to Monitor**:
- Service availability
- Response time
- Uptime percentage

---

## Support Contacts

### Internal Team
- **DevOps Lead**: [Email] [Phone]
- **Backend Lead**: [Email] [Phone]
- **Mobile Lead**: [Email] [Phone]
- **Product Manager**: [Email] [Phone]

### External Providers
- **AWS Support**: support.aws.amazon.com
- **Stripe Support**: support.stripe.com
- **Twilio Support**: support.twilio.com
- **SendGrid Support**: support.sendgrid.com

---

**Last Updated**: 2025-10-30
**Version**: 1.0
**Next Review**: 2026-01-30
