# Town Car Operations Runbook

**Project:** Town Car Application
**Version:** 1.0.0
**Last Updated:** 2025-10-30
**Status:** Production Ready

---

## Table of Contents

1. [Daily Operations](#daily-operations)
2. [Common Tasks](#common-tasks)
3. [Troubleshooting](#troubleshooting)
4. [Emergency Procedures](#emergency-procedures)
5. [Maintenance Tasks](#maintenance-tasks)
6. [Monitoring & Alerts](#monitoring--alerts)

---

## Daily Operations

### Morning Checklist (9:00 AM)

```bash
# 1. Check system health
curl https://api.towncar.com/health

# 2. Check application status
pm2 status
# or
kubectl get pods -n production

# 3. Check error dashboard
# Visit: https://sentry.io/organizations/towncar/issues/

# 4. Review overnight logs
pm2 logs towncar-api --lines 100

# 5. Check CloudWatch alarms
aws cloudwatch describe-alarms --state-value ALARM

# 6. Verify backups completed
aws s3 ls s3://towncar-backups-prod/database/ --recursive | tail -5

# 7. Check pending appointments
# Query database or use admin dashboard

# 8. Review metrics dashboard
# Visit CloudWatch dashboard
```

### End of Day Checklist (5:00 PM)

- [ ] No critical alarms active
- [ ] All services running normally
- [ ] No unresolved high-priority errors
- [ ] Backup verification completed
- [ ] On-call handoff completed (if applicable)

---

## Common Tasks

### Restart API Server

**PM2:**
```bash
# Graceful restart
pm2 restart towncar-api

# View logs
pm2 logs towncar-api

# Check status
pm2 status
```

**Docker:**
```bash
# Restart container
docker restart towncar-api

# View logs
docker logs -f towncar-api --tail 100
```

**Kubernetes:**
```bash
# Restart deployment
kubectl rollout restart deployment/towncar-api -n production

# Check status
kubectl get pods -n production

# View logs
kubectl logs -f deployment/towncar-api -n production
```

### View Application Logs

**PM2:**
```bash
# Real-time logs
pm2 logs towncar-api

# Last 100 lines
pm2 logs towncar-api --lines 100

# Error logs only
pm2 logs towncar-api --err

# Save logs to file
pm2 logs towncar-api --lines 1000 > logs.txt
```

**CloudWatch Logs:**
```bash
# View recent logs
aws logs tail /aws/towncar/api --follow

# Query logs
aws logs filter-log-events \
  --log-group-name /aws/towncar/api \
  --filter-pattern "ERROR" \
  --start-time $(date -d '1 hour ago' +%s)000
```

### Clear Cache (Redis)

```bash
# Connect to Redis
redis-cli -h $REDIS_HOST -p 6379 -a $REDIS_PASSWORD

# Clear all cache
FLUSHALL

# Clear specific pattern
KEYS "appointments:*" | xargs redis-cli DEL

# Check cache statistics
INFO stats
```

### Database Operations

**Connect to Database:**
```bash
# Using psql
psql "$DATABASE_URL"

# Or with connection details
psql -h hostname -U username -d database_name
```

**Common Queries:**
```sql
-- Check active users
SELECT COUNT(*) FROM users WHERE "deletedAt" IS NULL;

-- Check today's appointments
SELECT COUNT(*) FROM appointments
WHERE "appointmentDate" >= CURRENT_DATE
AND "appointmentDate" < CURRENT_DATE + INTERVAL '1 day';

-- Check pending payments
SELECT COUNT(*), SUM(amount) FROM payments WHERE status = 'PENDING';

-- Check database size
SELECT pg_size_pretty(pg_database_size('towncar_prod'));

-- Check active connections
SELECT count(*) FROM pg_stat_activity;

-- Kill long-running query
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE state = 'active' AND pid <> pg_backend_pid();
```

### Deploy New Version

```bash
# 1. Pull latest code
cd /var/www/towncar-api
git pull origin main

# 2. Install dependencies
npm ci --production

# 3. Run migrations
npx prisma migrate deploy

# 4. Restart application
pm2 restart towncar-api

# 5. Monitor logs
pm2 logs towncar-api

# 6. Health check
curl https://api.towncar.com/health
```

### Rollback Deployment

```bash
# 1. Checkout previous version
git log --oneline -10
git checkout <previous-commit-hash>

# 2. Reinstall dependencies
npm ci --production

# 3. Rollback database migrations (if needed)
npx prisma migrate resolve --rolled-back <migration-name>

# 4. Restart application
pm2 restart towncar-api

# 5. Verify rollback
curl https://api.towncar.com/health
```

### Scale Application

**Manual Scaling:**
```bash
# PM2 cluster mode
pm2 scale towncar-api 4  # Scale to 4 instances

# Check instances
pm2 status
```

**Auto Scaling (AWS):**
```bash
# Update auto scaling group
aws autoscaling set-desired-capacity \
  --auto-scaling-group-name towncar-prod-asg \
  --desired-capacity 4

# Check current capacity
aws autoscaling describe-auto-scaling-groups \
  --auto-scaling-group-names towncar-prod-asg
```

### Manage Environment Variables

**View:**
```bash
# List Parameter Store values
aws ssm get-parameters-by-path \
  --path "/towncar/prod" \
  --recursive \
  --query "Parameters[*].[Name,Value]" \
  --output table
```

**Update:**
```bash
# Update single parameter
aws ssm put-parameter \
  --name "/towncar/prod/jwt-secret" \
  --value "new-secret-value" \
  --overwrite

# Restart app to load new values
pm2 restart towncar-api
```

---

## Troubleshooting

### Issue: API Returns 500 Errors

**Symptoms:**
- API endpoints returning 500 status
- Increased error rate in monitoring

**Diagnosis:**
```bash
# 1. Check application logs
pm2 logs towncar-api --err --lines 50

# 2. Check Sentry for errors
# Visit: https://sentry.io

# 3. Check database connectivity
psql "$DATABASE_URL" -c "SELECT 1;"

# 4. Check Redis connectivity
redis-cli -h $REDIS_HOST ping
```

**Solutions:**
1. If database connection issue → Check security groups, restart database
2. If out of memory → Restart application, check for memory leaks
3. If external API issue → Check third-party service status
4. If code error → Review logs, deploy hotfix if needed

### Issue: Slow API Response Times

**Symptoms:**
- API latency > 500ms
- Users reporting slow performance

**Diagnosis:**
```bash
# 1. Check server resources
top
free -h
df -h

# 2. Check database performance
psql "$DATABASE_URL" -c "SELECT * FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10;"

# 3. Check Redis hit rate
redis-cli INFO stats | grep hit_rate

# 4. Check application metrics
# View CloudWatch metrics
```

**Solutions:**
1. If high CPU → Scale horizontally, optimize code
2. If slow queries → Add database indexes, optimize queries
3. If low cache hit rate → Increase cache TTL, warm cache
4. If external API slow → Implement timeouts, add caching

### Issue: Database Connection Errors

**Symptoms:**
- "ECONNREFUSED" errors
- "too many connections" errors

**Diagnosis:**
```bash
# 1. Check database status
aws rds describe-db-instances \
  --db-instance-identifier towncar-prod-db \
  --query 'DBInstances[0].DBInstanceStatus'

# 2. Check active connections
psql "$DATABASE_URL" -c "SELECT count(*) FROM pg_stat_activity;"

# 3. Check security groups
aws ec2 describe-security-groups --group-ids sg-xxxxx
```

**Solutions:**
1. If database down → Wait for AWS to restore, promote replica
2. If too many connections → Restart application, increase max_connections
3. If security group issue → Update security group rules
4. If network issue → Check VPC configuration, route tables

### Issue: Payment Failures

**Symptoms:**
- Stripe payment failures
- Users cannot complete checkout

**Diagnosis:**
```bash
# 1. Check Stripe dashboard
# Visit: https://dashboard.stripe.com/

# 2. Check webhook endpoint
curl -X POST https://api.towncar.com/webhooks/stripe

# 3. Check application logs
pm2 logs towncar-api | grep -i stripe

# 4. Check Stripe test mode vs production mode
echo $STRIPE_SECRET_KEY | grep -o "^sk_live"
```

**Solutions:**
1. If webhook issue → Check SSL certificate, verify webhook secret
2. If API key issue → Verify using correct production keys
3. If Stripe outage → Check Stripe status page
4. If validation error → Review payment amount, currency

### Issue: Notifications Not Sending

**Symptoms:**
- Users not receiving push notifications
- SMS/email not being delivered

**Diagnosis:**
```bash
# 1. Check Firebase credentials
# Verify FIREBASE_PROJECT_ID in environment

# 2. Check Twilio status
# Visit: https://status.twilio.com/

# 3. Check SendGrid status
# Visit: https://status.sendgrid.com/

# 4. Check application logs
pm2 logs towncar-api | grep -i notification
```

**Solutions:**
1. If FCM issue → Check Firebase credentials, device tokens
2. If Twilio issue → Check account balance, verify phone number
3. If SendGrid issue → Check API key, sender verification
4. If rate limiting → Check third-party rate limits

### Issue: High Memory Usage

**Symptoms:**
- Server running out of memory
- Application crashes with OOM errors

**Diagnosis:**
```bash
# 1. Check memory usage
free -h
ps aux --sort=-%mem | head -10

# 2. Check for memory leaks
pm2 monit

# 3. Check Node.js heap size
node -e "console.log(v8.getHeapStatistics())"
```

**Solutions:**
1. Restart application immediately
2. Increase server memory if consistently high
3. Check for memory leaks in code
4. Optimize queries and caching
5. Enable heap snapshots for analysis

---

## Emergency Procedures

### Critical Bug Found

**Priority: CRITICAL**
**Response Time: Immediate**

1. **Assess Severity** (5 min)
   - Is production affected?
   - How many users impacted?
   - Is data at risk?

2. **Communicate** (2 min)
   ```bash
   # Post to Slack
   curl -X POST $SLACK_WEBHOOK_URL \
     -d '{"text":"🚨 CRITICAL: Production issue detected. Investigating..."}'
   ```

3. **Rollback if Needed** (10 min)
   ```bash
   # Rollback to previous version
   git checkout <previous-stable-commit>
   npm ci --production
   pm2 restart towncar-api
   ```

4. **Apply Hotfix** (30-60 min)
   - Fix the bug
   - Test thoroughly
   - Deploy fix
   - Monitor closely

5. **Post-Mortem** (within 24 hours)
   - Document what happened
   - Root cause analysis
   - Prevention measures

### Data Breach Response

**Priority: CRITICAL**
**Response Time: Immediate**

1. **Isolate Systems** (Immediate)
   ```bash
   # Disable affected accounts
   # Block suspicious IPs in WAF
   # Rotate credentials
   ```

2. **Assess Impact** (30 min)
   - What data was accessed?
   - How many users affected?
   - How did breach occur?

3. **Contain Breach** (1 hour)
   - Close vulnerability
   - Change all passwords/keys
   - Review all access logs

4. **Notify** (72 hours for GDPR)
   - Notify affected users
   - Notify authorities if required
   - Notify insurance provider

5. **Recover** (varies)
   - Restore from clean backup
   - Implement additional security
   - Monitor for further attempts

### Database Corruption

**Priority: HIGH**
**Response Time: < 30 min**

1. **Stop Application** (Immediate)
   ```bash
   pm2 stop towncar-api
   ```

2. **Assess Damage** (15 min)
   - Identify corrupted data
   - Determine corruption time
   - Check backup integrity

3. **Restore from Backup** (30-60 min)
   ```bash
   # Restore from point-in-time
   aws rds restore-db-instance-to-point-in-time \
     --source-db-instance-identifier towncar-prod-db \
     --target-db-instance-identifier towncar-prod-db-restored \
     --restore-time "2025-10-30T10:00:00Z"
   ```

4. **Verify Restoration** (15 min)
   - Check data integrity
   - Run validation queries
   - Test critical paths

5. **Resume Service** (5 min)
   ```bash
   pm2 start towncar-api
   ```

### Service Outage

**Priority: HIGH**
**Response Time: < 15 min**

1. **Confirm Outage** (2 min)
   ```bash
   curl https://api.towncar.com/health
   ping api.towncar.com
   ```

2. **Check Infrastructure** (5 min)
   - EC2 instances running?
   - Load balancer healthy?
   - Database accessible?

3. **Restore Service** (varies)
   - Restart failed services
   - Scale up if overloaded
   - Failover to DR if needed

4. **Communicate** (ongoing)
   - Update status page
   - Notify users via app
   - Post to social media

---

## Maintenance Tasks

### Daily

- [ ] Review error dashboard
- [ ] Check backup completion
- [ ] Monitor system metrics
- [ ] Review pending support tickets

### Weekly

- [ ] Review security logs
- [ ] Check for dependency updates
- [ ] Review slow query logs
- [ ] Analyze traffic patterns
- [ ] Clean up old logs

### Monthly

- [ ] Review and optimize database indexes
- [ ] Check SSL certificate expiration
- [ ] Review AWS costs
- [ ] Update documentation
- [ ] Review access permissions
- [ ] Database maintenance (VACUUM, ANALYZE)

### Quarterly

- [ ] Disaster recovery drill
- [ ] Security audit
- [ ] Performance testing
- [ ] Review and update runbooks
- [ ] Team training on procedures

---

## Monitoring & Alerts

### Alert Levels

| Level | Response Time | Notification |
|-------|---------------|--------------|
| CRITICAL | Immediate | Page on-call + Slack + Email |
| HIGH | 15 minutes | Slack + Email |
| MEDIUM | 1 hour | Slack |
| LOW | Next business day | Email |

### Common Alerts

#### API Response Time High
- **Threshold:** > 500ms average
- **Check:** Server resources, database queries, external APIs
- **Action:** Scale up, optimize queries, add caching

#### Error Rate High
- **Threshold:** > 1% of requests
- **Check:** Application logs, Sentry dashboard
- **Action:** Identify and fix errors, rollback if needed

#### CPU Utilization High
- **Threshold:** > 70% for 5 minutes
- **Check:** Running processes, resource usage
- **Action:** Scale horizontally, optimize code

#### Database Connections High
- **Threshold:** > 80 connections
- **Check:** Active queries, connection leaks
- **Action:** Restart app, increase max_connections

#### Disk Space Low
- **Threshold:** < 20% free
- **Check:** Log files, temp files, uploads
- **Action:** Clean up old files, increase disk size

---

## Quick Reference

### Important URLs

- **Production API:** https://api.towncar.com
- **Admin Dashboard:** https://admin.towncar.com
- **Sentry:** https://sentry.io/organizations/towncar
- **AWS Console:** https://console.aws.amazon.com
- **Stripe Dashboard:** https://dashboard.stripe.com
- **Firebase Console:** https://console.firebase.google.com

### Important Commands

```bash
# View API status
curl https://api.towncar.com/health

# Restart API
pm2 restart towncar-api

# View logs
pm2 logs towncar-api

# Check database
psql "$DATABASE_URL" -c "SELECT 1;"

# Clear cache
redis-cli -h $REDIS_HOST FLUSHALL

# Deploy new version
./scripts/deploy/deploy-backend.sh production

# Run backup
./scripts/backup/backup-database.sh
```

### Emergency Contacts

| Role | Contact | Phone |
|------|---------|-------|
| On-Call Engineer | oncall@towncar.com | +1-XXX-XXX-XXXX |
| DevOps Lead | devops-lead@towncar.com | +1-XXX-XXX-XXXX |
| CTO | cto@towncar.com | +1-XXX-XXX-XXXX |
| AWS Support | AWS Console | - |

---

**Document Version:** 1.0.0
**Last Review:** 2025-10-30
**Next Review:** 2025-11-30
