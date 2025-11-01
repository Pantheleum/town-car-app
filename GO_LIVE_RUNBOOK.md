# Town Car - Go-Live Runbook

## Document Information
- **Purpose**: Step-by-step procedures for production go-live
- **Audience**: DevOps, Engineering Team, Operations
- **Last Updated**: 2025-10-30
- **Version**: 1.0

---

## Pre-Launch Preparation (T-7 Days)

### Week Before Launch

#### Day -7: Final Infrastructure Review
**Time Required**: 2-3 hours

1. **Verify AWS Infrastructure**
   ```bash
   # Check all resources are provisioned
   aws ec2 describe-instances --filters "Name=tag:Project,Values=towncar"
   aws rds describe-db-instances
   aws elasticache describe-cache-clusters
   aws s3 ls
   ```

2. **Verify DNS Configuration**
   ```bash
   # Check DNS records
   dig towncar.com
   dig api.towncar.com
   dig admin.towncar.com
   dig cdn.towncar.com
   ```

3. **Verify SSL Certificates**
   ```bash
   # Check certificate expiration
   echo | openssl s_client -connect towncar.com:443 2>/dev/null | openssl x509 -noout -dates
   echo | openssl s_client -connect api.towncar.com:443 2>/dev/null | openssl x509 -noout -dates
   ```

**Checklist**:
- [ ] All AWS resources provisioned
- [ ] DNS records propagated
- [ ] SSL certificates valid (>30 days)
- [ ] CloudWatch monitoring active
- [ ] Backup automation configured

---

#### Day -5: Application Deployment Test
**Time Required**: 4-6 hours

1. **Deploy to Staging Environment**
   ```bash
   # Deploy backend
   cd town-car-backend
   ./scripts/deploy-backend-production.sh --environment staging

   # Test deployment
   curl https://api-staging.towncar.com/health
   ```

2. **Run Integration Tests**
   ```bash
   npm run test:integration
   ```

3. **Load Testing**
   ```bash
   # Using Artillery or k6
   artillery quick --count 100 --num 50 https://api-staging.towncar.com
   ```

**Checklist**:
- [ ] Staging deployment successful
- [ ] All integration tests pass
- [ ] Load testing completed (target: 100 RPS)
- [ ] No performance degradation
- [ ] No memory leaks detected

---

#### Day -3: Security Audit
**Time Required**: 3-4 hours

1. **Security Scan**
   ```bash
   # Run OWASP ZAP or similar
   # Check for common vulnerabilities

   # SSL Labs test
   # Visit: https://www.ssllabs.com/ssltest/

   # Security headers
   curl -I https://api.towncar.com
   ```

2. **Dependency Audit**
   ```bash
   npm audit
   npm audit fix
   ```

3. **Secrets Verification**
   ```bash
   # Ensure no secrets in code
   git secrets --scan-history
   ```

**Checklist**:
- [ ] No critical vulnerabilities found
- [ ] SSL Labs grade A or A+
- [ ] Security headers configured
- [ ] No exposed secrets
- [ ] Dependencies up to date

---

#### Day -2: Final Testing & Verification
**Time Required**: Full day

1. **End-to-End Testing**
   - User registration flow
   - Login/logout
   - Booking creation
   - Payment processing
   - Driver assignment
   - Real-time tracking
   - Notifications (push, SMS, email)
   - Admin panel functionality

2. **Mobile App Testing**
   ```bash
   # Test on multiple devices
   # Android: Various manufacturers and OS versions
   # iOS: Different iPhone models and iOS versions
   ```

3. **Browser Compatibility Testing**
   - Chrome (latest 2 versions)
   - Firefox (latest 2 versions)
   - Safari (latest 2 versions)
   - Edge (latest 2 versions)

**Checklist**:
- [ ] All E2E tests pass
- [ ] Mobile apps tested on 5+ devices
- [ ] Browser compatibility verified
- [ ] No critical bugs
- [ ] User experience smooth

---

#### Day -1: Final Preparations
**Time Required**: 4-6 hours

1. **Team Briefing**
   - Review go-live procedures
   - Assign roles and responsibilities
   - Confirm contact information
   - Review escalation procedures

2. **Communication Preparation**
   - Draft announcement emails
   - Prepare social media posts
   - Update website
   - Prepare press release (if applicable)

3. **Monitoring Setup Verification**
   ```bash
   # Test alerts
   # Simulate downtime
   # Verify alert delivery
   ```

4. **Final Backup**
   ```bash
   # Create final pre-launch backup
   ./scripts/backup-database.sh
   aws rds create-db-snapshot --db-instance-identifier towncar-prod-db
   ```

**Checklist**:
- [ ] Team briefed
- [ ] Roles assigned
- [ ] Communications prepared
- [ ] Monitoring verified
- [ ] Final backup created
- [ ] Rollback plan ready

---

## Go-Live Day (T-0)

### Timeline: Go-Live at 6:00 AM Local Time

---

### T-2 hours (4:00 AM): Pre-Launch Checks
**Duration**: 60 minutes
**Team**: DevOps, Backend Engineer

1. **System Health Check**
   ```bash
   # Check all services
   curl https://api.towncar.com/health

   # Check database
   psql $DATABASE_URL -c "SELECT version();"

   # Check Redis
   redis-cli -h $REDIS_HOST ping

   # Check S3
   aws s3 ls s3://towncar-uploads-prod/
   ```

2. **Review Metrics**
   ```bash
   # Check CloudWatch metrics
   # Verify baseline metrics
   # Ensure no anomalies
   ```

3. **Verify Monitoring**
   ```bash
   # Check all monitoring systems
   # UptimeRobot: All monitors green
   # CloudWatch: All alarms clear
   # Sentry: No errors
   ```

**Go/No-Go Decision Point #1**
- [ ] All systems healthy
- [ ] No active incidents
- [ ] Team ready
- [ ] **Decision**: GO / NO-GO

---

### T-1 hour (5:00 AM): Final Deployment
**Duration**: 45 minutes
**Team**: DevOps, Backend Engineer, QA

1. **Database Migration**
   ```bash
   cd town-car-backend

   # Create pre-migration backup
   ./scripts/backup-database.sh

   # Run migrations
   ./scripts/production-migration.sh

   # Verify migrations
   npx prisma migrate status
   ```

2. **Backend Deployment**
   ```bash
   # Deploy backend
   ./scripts/deploy-backend-production.sh

   # Verify deployment
   pm2 status

   # Check logs
   pm2 logs --lines 50
   ```

3. **Smoke Tests**
   ```bash
   # Test critical endpoints
   ./scripts/smoke-tests.sh
   ```

**Go/No-Go Decision Point #2**
- [ ] Deployment successful
- [ ] Smoke tests passed
- [ ] No errors in logs
- [ ] **Decision**: GO / NO-GO

---

### T-15 minutes (5:45 AM): Final Verification
**Duration**: 10 minutes
**Team**: All hands

1. **Quick Verification**
   - [ ] API responding: `curl https://api.towncar.com/health`
   - [ ] Admin panel loading: `curl https://admin.towncar.com`
   - [ ] CDN serving files: `curl https://cdn.towncar.com/test.txt`
   - [ ] Database queries: Test query execution
   - [ ] Redis cache: Test cache read/write
   - [ ] Payment gateway: Test mode transaction

2. **Team Sync**
   - All team members on call
   - Monitoring dashboards open
   - Incident response ready

**Go/No-Go Decision Point #3**
- [ ] All verifications passed
- [ ] Team ready
- [ ] **Decision**: GO / NO-GO

---

### T-0 (6:00 AM): GO LIVE
**Team**: All hands

1. **Enable Production**
   ```bash
   # Turn off maintenance mode (if applicable)
   export MAINTENANCE_MODE=false
   pm2 reload all
   ```

2. **Public Announcement**
   - [ ] Update status page: "All Systems Operational"
   - [ ] Send announcement email
   - [ ] Post on social media
   - [ ] Notify stakeholders

3. **App Store Release**
   - [ ] Release customer app on Google Play
   - [ ] Release customer app on App Store
   - [ ] Distribute admin app to team

**System is now LIVE**

---

### T+15 minutes (6:15 AM): Initial Monitoring
**Duration**: 15 minutes
**Team**: DevOps, Backend Engineer

**Monitor Key Metrics**:
```bash
# API Response Time
# Database Connection Count
# Redis Hit Rate
# Error Rate
# Active Users
```

**Actions**:
- [ ] Check CloudWatch dashboard
- [ ] Review Sentry errors
- [ ] Monitor UptimeRobot
- [ ] Check application logs
- [ ] Verify user activity

**Alert Criteria**:
- Response time > 1000ms: Investigate
- Error rate > 1%: Investigate
- Database connections > 80: Scale up
- Any 5XX errors: Immediate investigation

---

### T+1 hour (7:00 AM): First Hour Report
**Duration**: 15 minutes
**Team**: Product Manager, Engineering Lead

**Metrics to Report**:
- API uptime: ____%
- Average response time: ____ms
- Total requests: _____
- Error rate: ____%
- New user registrations: _____
- Bookings created: _____
- Payments processed: $_____

**Status Update**:
- [ ] Send update to stakeholders
- [ ] Update team chat
- [ ] Document any issues

---

### T+4 hours (10:00 AM): Morning Check-in
**Duration**: 30 minutes
**Team**: Full team

**Review**:
- System performance
- User feedback
- Error logs
- Support tickets
- Social media mentions
- App store reviews

**Actions**:
- Address any issues
- Adjust monitoring thresholds if needed
- Plan hotfixes if required

---

### T+8 hours (2:00 PM): Midday Review
**Duration**: 30 minutes
**Team**: Full team

**Review**:
- 8-hour metrics
- User acquisition
- Conversion rates
- Top issues
- Performance trends

**Actions**:
- Document lessons learned
- Plan improvements
- Schedule hotfixes if needed

---

### T+12 hours (6:00 PM): End of Day Review
**Duration**: 1 hour
**Team**: Full team

**Day 1 Report**:
- Total uptime: ____%
- Peak concurrent users: _____
- Total registrations: _____
- Total bookings: _____
- Total revenue: $_____
- Critical issues: _____
- Issues resolved: _____
- Outstanding issues: _____

**Actions**:
- Generate detailed report
- Schedule tomorrow's standups
- Plan next day activities
- Celebrate launch! 🎉

---

## Post-Launch Monitoring (Week 1)

### Daily Standup Schedule
- **Time**: 9:00 AM Daily
- **Duration**: 15 minutes
- **Attendees**: Engineering team, Product Manager

**Agenda**:
1. Review previous 24 hours
2. Current system status
3. User feedback highlights
4. Issues and blockers
5. Today's priorities

### Daily Monitoring Tasks
- [ ] Review error logs (morning and afternoon)
- [ ] Check performance metrics
- [ ] Monitor user feedback
- [ ] Review app store ratings
- [ ] Check support tickets
- [ ] Verify backups completed
- [ ] Review security logs

### Weekly Report (End of Week 1)
**Generate comprehensive report including**:
- Uptime statistics
- Performance metrics
- User acquisition numbers
- Revenue generated
- Top issues and resolutions
- User feedback summary
- App store ratings/reviews
- Lessons learned
- Action items for Week 2

---

## Incident Response Procedures

### Severity Levels

**P0 - Critical (System Down)**
- Complete outage
- Data loss
- Security breach
- Response time: Immediate
- Escalation: Immediate to CTO

**P1 - Major (Degraded Service)**
- Partial outage
- Major feature broken
- Payment processing issues
- Response time: 15 minutes
- Escalation: Within 30 minutes

**P2 - Minor (Limited Impact)**
- Non-critical feature broken
- Performance degradation
- Minor bugs
- Response time: 1 hour
- Escalation: If not resolved in 4 hours

**P3 - Low (Minimal Impact)**
- UI issues
- Minor inconveniences
- Response time: Next business day

---

### Incident Response Steps

**1. Detection** (0-5 minutes)
- Alert received
- Initial assessment
- Log into systems

**2. Triage** (5-10 minutes)
- Determine severity
- Assign incident commander
- Assemble response team
- Create incident ticket

**3. Investigation** (10-30 minutes)
- Review logs
- Check metrics
- Identify root cause
- Determine impact

**4. Communication** (Ongoing)
- Update status page
- Notify stakeholders
- Keep team informed
- Document actions

**5. Resolution** (Variable)
- Implement fix
- Deploy changes
- Verify resolution
- Monitor stability

**6. Post-Incident** (24 hours after)
- Write post-mortem
- Identify preventive measures
- Update documentation
- Share lessons learned

---

## Rollback Procedures

### When to Rollback
- Multiple critical bugs discovered
- System instability
- Data integrity issues
- Security vulnerabilities
- Performance degradation (>50%)

### Rollback Decision Maker
- **During business hours**: Engineering Lead
- **After hours**: On-call DevOps Engineer
- **Major decision**: CTO approval required

### Rollback Steps

**1. Announce Rollback** (0-2 minutes)
```
ROLLBACK INITIATED
Time: ___________
Initiated by: ___________
Reason: ___________
```

**2. Stop Application** (2-5 minutes)
```bash
ssh api.towncar.com
pm2 stop all
```

**3. Restore Database** (5-30 minutes)
```bash
# Restore from snapshot
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier towncar-prod-db-restored \
  --db-snapshot-identifier rds:towncar-prod-db-prelaunch
```

**4. Deploy Previous Version** (30-45 minutes)
```bash
# Restore previous code
cd /var/www/towncar-api
git checkout <PREVIOUS_COMMIT>
pm2 reload all
```

**5. Verify Rollback** (45-50 minutes)
```bash
# Test endpoints
curl https://api.towncar.com/health
# Run smoke tests
./scripts/smoke-tests.sh
```

**6. Update Status** (50-60 minutes)
- Update status page
- Notify stakeholders
- Post on social media
- Document incident

---

## Contact Information

### On-Call Rotation
**Primary Engineer**: [Name] - [Phone] - [Email]
**Secondary Engineer**: [Name] - [Phone] - [Email]
**Manager**: [Name] - [Phone] - [Email]

### Emergency Contacts
**DevOps Lead**: [Phone]
**CTO**: [Phone]
**CEO**: [Phone]

### Service Providers
**AWS Support**: 1-800-XXX-XXXX (Premium)
**Stripe Support**: support.stripe.com
**Twilio Support**: support.twilio.com

### Communication Channels
**Slack**: #towncar-launch, #towncar-incidents
**Email**: team@towncar.com
**Status Page**: status.towncar.com

---

## Success Celebration

### When to Celebrate
- After 24 hours of successful operation
- After resolving all P0/P1 issues
- When team agrees system is stable

### Team Recognition
- Thank the entire team
- Highlight individual contributions
- Share metrics and achievements
- Document wins

---

## Post-Launch Activities (Days 2-7)

### Day 2-3
- Continue intensive monitoring
- Address user feedback
- Deploy hotfixes as needed
- Optimize performance

### Day 4-7
- Transition to normal operations
- Reduce monitoring frequency
- Plan feature improvements
- Generate Week 1 report

### Week 2+
- Normal sprint cadence
- Regular maintenance
- Feature development
- Continuous improvement

---

**Document Owner**: DevOps Lead
**Approved By**: CTO
**Last Updated**: 2025-10-30
**Version**: 1.0
