# Town Car Database Setup Guide

Complete guide for setting up and managing the Town Car PostgreSQL database with Prisma ORM.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Database Schema](#database-schema)
4. [Installation](#installation)
5. [Configuration](#configuration)
6. [Running Migrations](#running-migrations)
7. [Seeding Data](#seeding-data)
8. [Database Management](#database-management)
9. [Backup & Restore](#backup--restore)
10. [Performance Optimization](#performance-optimization)
11. [Common Queries](#common-queries)
12. [Troubleshooting](#troubleshooting)

---

## Prerequisites

- **PostgreSQL**: Version 14 or higher
- **Node.js**: Version 18 or higher
- **npm**: Version 9 or higher
- **Prisma CLI**: Installed globally or via npx

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# 3. Create database
createdb towncar_db

# 4. Run migrations
npx prisma migrate dev --name init

# 5. Generate Prisma Client
npx prisma generate

# 6. Seed database with sample data
npx prisma db seed

# 7. Open Prisma Studio (optional)
npx prisma studio
```

---

## Database Schema

### Overview

The Town Car database consists of **24 tables** organized into the following modules:

#### Core Tables (4)
- `users` - Authentication and user management
- `customers` - Customer-specific information
- `staff` - Staff/mechanic profiles
- `addresses` - User addresses

#### Vehicle Management (3)
- `vehicle_makes` - Car manufacturers
- `vehicle_models` - Specific car models
- `vehicles` - Customer vehicles

#### Service Management (3)
- `services` - Service catalog
- `service_packages` - Bundled service offerings
- `package_services` - Package-service junction table

#### Appointment System (3)
- `appointments` - Appointment bookings
- `appointment_services` - Appointment-service junction
- `service_history` - Historical service records

#### Payment System (2)
- `payments` - Payment transactions
- `payment_methods` - Stored payment methods

#### Supporting Systems (9)
- `loyalty_transactions` - Loyalty program
- `reviews` - Customer reviews
- `notifications` - Push/SMS/email notifications
- `maintenance_reminders` - Service reminders
- `inventory` - Parts and supplies
- `inventory_usage` - Inventory tracking
- `staff_schedules` - Staff availability
- `documents` - File storage references
- `audit_logs` - System audit trail

### Entity Relationship Diagram

```
User (1) ──┬──> (1) Customer ──> (N) Vehicle
           │
           └──> (1) Staff ──> (N) StaffSchedule

Customer (1) ──> (N) Vehicle ──> (N) Appointment
                                      │
Appointment (1) ─┬──> (N) AppointmentService ─> (1) Service
                 ├──> (N) Payment
                 ├──> (1) Review
                 └──> (N) Document

Service (1) ──> (N) ServiceHistory
           └──> (N) InventoryUsage ─> (1) Inventory
```

---

## Installation

### 1. Install PostgreSQL

**macOS (Homebrew):**
```bash
brew install postgresql@14
brew services start postgresql@14
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:**
Download from [postgresql.org](https://www.postgresql.org/download/windows/)

### 2. Create Database

```bash
# Using psql
psql -U postgres
CREATE DATABASE towncar_db;
\q

# Or using createdb command
createdb towncar_db
```

### 3. Install Project Dependencies

```bash
cd town-car-backend
npm install
```

---

## Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Database Connection
DATABASE_URL="postgresql://username:password@localhost:5432/towncar_db?schema=public"

# Example configurations:
# Local: postgresql://postgres:password@localhost:5432/towncar_db
# Docker: postgresql://postgres:password@db:5432/towncar_db
# Cloud: postgresql://user:pass@host.provider.com:5432/towncar_db?sslmode=require
```

### Connection String Format

```
postgresql://[user]:[password]@[host]:[port]/[database]?[parameters]
```

**Parameters:**
- `schema=public` - Default schema
- `sslmode=require` - For production/cloud databases
- `connection_limit=10` - Connection pool size
- `pool_timeout=10` - Pool timeout in seconds

---

## Running Migrations

### Development

```bash
# Create and apply new migration
npx prisma migrate dev --name description_of_changes

# Reset database (⚠️ DESTROYS ALL DATA)
npx prisma migrate reset

# Deploy migrations (production)
npx prisma migrate deploy

# Check migration status
npx prisma migrate status
```

### Migration Commands

| Command | Description |
|---------|-------------|
| `migrate dev` | Create migration and apply in development |
| `migrate deploy` | Apply pending migrations in production |
| `migrate reset` | Reset database and rerun all migrations |
| `migrate status` | Check migration status |
| `migrate resolve` | Resolve migration issues |

### Common Migration Scenarios

**Add new field:**
```bash
# 1. Update schema.prisma
# 2. Create migration
npx prisma migrate dev --name add_user_avatar_field
```

**Create new table:**
```bash
# 1. Add model to schema.prisma
# 2. Create migration
npx prisma migrate dev --name add_promocodes_table
```

---

## Seeding Data

### Run Seed Script

```bash
# Seed database
npx prisma db seed

# Or directly
node prisma/seed.js
```

### Seed Data Includes

- **7 Users**
  - 1 Admin (admin@towncar.com)
  - 1 Manager (manager@towncar.com)
  - 2 Staff Members
  - 3 Customers

- **Vehicle Data**
  - 5 Makes (Toyota, Honda, Ford, Chevrolet, Nissan)
  - 5 Models
  - 3 Customer Vehicles

- **Services**
  - 6 Service Types
  - 1 Service Package

- **Sample Transactions**
  - 3 Appointments
  - 1 Completed Payment
  - 1 Review
  - Notifications
  - Loyalty Transactions

### Test Credentials

```
Admin:    admin@towncar.com      / Password123!
Manager:  manager@towncar.com    / Password123!
Staff:    mechanic1@towncar.com  / Password123!
Customer: john.doe@email.com     / Password123!
```

---

## Database Management

### Prisma Studio

Visual database browser:

```bash
npx prisma studio
```

Opens at `http://localhost:5555`

### Generate Prisma Client

After schema changes:

```bash
npx prisma generate
```

### Format Schema

```bash
npx prisma format
```

### Validate Schema

```bash
npx prisma validate
```

---

## Backup & Restore

### Backup Database

**Full Backup:**
```bash
pg_dump -h localhost -U postgres -d towncar_db -F c -b -v -f "backup_$(date +%Y%m%d_%H%M%S).backup"
```

**SQL Format (Human-Readable):**
```bash
pg_dump -h localhost -U postgres -d towncar_db -F p -f "backup_$(date +%Y%m%d_%H%M%S).sql"
```

**Specific Tables:**
```bash
pg_dump -h localhost -U postgres -d towncar_db -t users -t appointments -F c -f "backup_partial.backup"
```

**Docker:**
```bash
docker exec -t postgres_container pg_dump -U postgres towncar_db > backup.sql
```

### Restore Database

**From Custom Format:**
```bash
pg_restore -h localhost -U postgres -d towncar_db -c -v "backup_20250101_120000.backup"
```

**From SQL Format:**
```bash
psql -h localhost -U postgres -d towncar_db -f "backup_20250101_120000.sql"
```

**Docker:**
```bash
cat backup.sql | docker exec -i postgres_container psql -U postgres -d towncar_db
```

### Automated Backup Script

Create `scripts/backup-db.sh`:

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/towncar"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="towncar_db"
DB_USER="postgres"

mkdir -p $BACKUP_DIR
pg_dump -h localhost -U $DB_USER -d $DB_NAME -F c -b -v -f "$BACKUP_DIR/backup_$DATE.backup"

# Keep only last 30 days
find $BACKUP_DIR -name "backup_*.backup" -mtime +30 -delete

echo "Backup completed: backup_$DATE.backup"
```

**Schedule with Cron:**
```bash
# Daily at 2 AM
0 2 * * * /path/to/backup-db.sh
```

---

## Performance Optimization

### Run Performance Scripts

```bash
# Analyze tables
psql -U postgres -d towncar_db -f database/performance.sql
```

### Key Optimizations

**1. Vacuum & Analyze:**
```sql
-- Update statistics
ANALYZE;

-- Reclaim storage
VACUUM;

-- Full maintenance
VACUUM ANALYZE;
```

**2. Check Indexes:**
```sql
-- Find missing indexes
SELECT schemaname, tablename, seq_scan, idx_scan
FROM pg_stat_user_tables
WHERE seq_scan > 0
ORDER BY seq_scan DESC;
```

**3. Monitor Cache Hit Ratio:**
```sql
-- Should be > 99%
SELECT
  ROUND(sum(blks_hit) / NULLIF(sum(blks_hit) + sum(blks_read), 0) * 100, 2) AS cache_hit_rate
FROM pg_stat_database;
```

### Performance Monitoring

```bash
# View active queries
psql -U postgres -d towncar_db -c "SELECT * FROM pg_stat_activity WHERE state = 'active';"

# Check database size
psql -U postgres -d towncar_db -c "SELECT pg_size_pretty(pg_database_size('towncar_db'));"

# Check table sizes
psql -U postgres -d towncar_db -c "
  SELECT
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
  FROM pg_tables
  WHERE schemaname = 'public'
  ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
"
```

---

## Common Queries

Useful queries are available in `database/common-queries.sql`:

### Example Queries

**Get upcoming appointments:**
```sql
SELECT
  a.appointmentNumber,
  u.firstName || ' ' || u.lastName AS customer,
  v.licensePlate,
  a.scheduledAt
FROM appointments a
JOIN users u ON a.customerId = u.id
JOIN vehicles v ON a.vehicleId = v.id
WHERE a.scheduledAt >= CURRENT_DATE
  AND a.status IN ('PENDING', 'CONFIRMED')
ORDER BY a.scheduledAt;
```

**Revenue report:**
```sql
SELECT
  TO_CHAR(transactionDate, 'YYYY-MM') AS month,
  COUNT(*) AS transactions,
  SUM(totalAmount) AS revenue
FROM payments
WHERE status = 'COMPLETED'
GROUP BY TO_CHAR(transactionDate, 'YYYY-MM')
ORDER BY month DESC;
```

---

## Troubleshooting

### Common Issues

**1. Connection Refused**
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start PostgreSQL
sudo systemctl start postgresql
```

**2. Authentication Failed**
```bash
# Reset password
sudo -u postgres psql
ALTER USER postgres PASSWORD 'newpassword';
```

**3. Database Does Not Exist**
```bash
# Create database
createdb towncar_db
```

**4. Permission Denied**
```bash
# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE towncar_db TO your_user;
```

**5. Migration Failed**
```bash
# Check migration status
npx prisma migrate status

# Resolve migration
npx prisma migrate resolve --applied "migration_name"
```

**6. Schema Out of Sync**
```bash
# Reset and regenerate
npx prisma generate
npx prisma db push
```

### Reset Database

**⚠️ WARNING: This will delete all data!**

```bash
# Drop and recreate
dropdb towncar_db
createdb towncar_db
npx prisma migrate dev --name init
npx prisma db seed
```

---

## Database Utilities

### Using Database Helper Functions

```javascript
const { prisma, paginatedQuery, executeTransaction } = require('./src/utils/database');

// Paginated query
const appointments = await paginatedQuery('appointment', {
  page: 1,
  limit: 10,
  where: { status: 'PENDING' },
  orderBy: { scheduledAt: 'desc' },
  include: { customer: true, vehicle: true }
});

// Transaction
await executeTransaction(async (tx) => {
  const user = await tx.user.create({ data: { ... } });
  const customer = await tx.customer.create({ data: { userId: user.id, ... } });
  return { user, customer };
});
```

---

## Best Practices

1. **Always backup before major changes**
2. **Run migrations in development first**
3. **Use transactions for related operations**
4. **Monitor query performance regularly**
5. **Keep indexes optimized**
6. **Use soft deletes for user data**
7. **Implement proper error handling**
8. **Use prepared statements to prevent SQL injection**
9. **Regular VACUUM and ANALYZE**
10. **Monitor connection pool usage**

---

## Additional Resources

- **Prisma Documentation**: https://www.prisma.io/docs
- **PostgreSQL Documentation**: https://www.postgresql.org/docs
- **DATABASE_DESIGN.md**: Complete schema documentation
- **database/**: SQL scripts for maintenance

---

## Support

For database-related issues:
1. Check logs: `tail -f logs/app.log`
2. Check Prisma logs: Enable with `DEBUG=prisma:*`
3. Review migration history: `npx prisma migrate status`
4. Consult DATABASE_DESIGN.md for schema details

---

**Last Updated**: October 2025
**Database Version**: PostgreSQL 14+
**Prisma Version**: 5.7.0
