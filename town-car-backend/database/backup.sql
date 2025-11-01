-- ============================================
-- Town Car Database Backup Script
-- PostgreSQL Backup Commands
-- ============================================

-- Full database backup
-- Run this command in terminal (not SQL client):
-- pg_dump -h localhost -U your_username -d towncar_db -F c -b -v -f "backup_$(date +%Y%m%d_%H%M%S).backup"

-- SQL format backup (human-readable)
-- pg_dump -h localhost -U your_username -d towncar_db -F p -f "backup_$(date +%Y%m%d_%H%M%S).sql"

-- Backup specific tables only
-- pg_dump -h localhost -U your_username -d towncar_db -t users -t customers -t appointments -F c -f "backup_partial_$(date +%Y%m%d_%H%M%S).backup"

-- Backup with compression
-- pg_dump -h localhost -U your_username -d towncar_db -F c -Z 9 -f "backup_compressed_$(date +%Y%m%d_%H%M%S).backup"

-- ============================================
-- Automated Backup Script (Bash)
-- Save as: backup-database.sh
-- ============================================

#!/bin/bash
#
# BACKUP_DIR="/var/backups/towncar"
# DATE=$(date +%Y%m%d_%H%M%S)
# DB_NAME="towncar_db"
# DB_USER="postgres"
#
# # Create backup directory if it doesn't exist
# mkdir -p $BACKUP_DIR
#
# # Perform backup
# pg_dump -h localhost -U $DB_USER -d $DB_NAME -F c -b -v -f "$BACKUP_DIR/backup_$DATE.backup"
#
# # Keep only last 30 days of backups
# find $BACKUP_DIR -name "backup_*.backup" -mtime +30 -delete
#
# echo "Backup completed: backup_$DATE.backup"

-- ============================================
-- Docker Backup Command
-- ============================================

-- If using Docker:
-- docker exec -t your_postgres_container pg_dump -U postgres towncar_db > backup_$(date +%Y%m%d_%H%M%S).sql

-- ============================================
-- Backup Verification Query
-- Check database size before backup
-- ============================================

SELECT
    pg_database.datname AS database_name,
    pg_size_pretty(pg_database_size(pg_database.datname)) AS size
FROM pg_database
WHERE datname = 'towncar_db';

-- Check table sizes
SELECT
    schemaname AS schema,
    tablename AS table_name,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS total_size,
    pg_size_pretty(pg_relation_size(schemaname||'.'||tablename)) AS table_size,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename) - pg_relation_size(schemaname||'.'||tablename)) AS index_size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Count records per table
SELECT
    'users' AS table_name, COUNT(*) AS record_count FROM users
UNION ALL
SELECT 'customers', COUNT(*) FROM customers
UNION ALL
SELECT 'staff', COUNT(*) FROM staff
UNION ALL
SELECT 'vehicles', COUNT(*) FROM vehicles
UNION ALL
SELECT 'appointments', COUNT(*) FROM appointments
UNION ALL
SELECT 'services', COUNT(*) FROM services
UNION ALL
SELECT 'payments', COUNT(*) FROM payments
UNION ALL
SELECT 'notifications', COUNT(*) FROM notifications
UNION ALL
SELECT 'reviews', COUNT(*) FROM reviews
ORDER BY table_name;
