-- ============================================
-- Town Car Database Restore Script
-- PostgreSQL Restore Commands
-- ============================================

-- Restore from custom format backup
-- Run this command in terminal (not SQL client):
-- pg_restore -h localhost -U your_username -d towncar_db -v "backup_20250101_120000.backup"

-- Restore from SQL format backup
-- psql -h localhost -U your_username -d towncar_db -f "backup_20250101_120000.sql"

-- Restore with clean (drop existing objects first)
-- pg_restore -h localhost -U your_username -d towncar_db -c -v "backup_20250101_120000.backup"

-- Restore specific tables only
-- pg_restore -h localhost -U your_username -d towncar_db -t users -t customers -v "backup_20250101_120000.backup"

-- ============================================
-- Restore Script (Bash)
-- Save as: restore-database.sh
-- ============================================

#!/bin/bash
#
# DB_NAME="towncar_db"
# DB_USER="postgres"
# BACKUP_FILE=$1
#
# if [ -z "$BACKUP_FILE" ]; then
#   echo "Usage: ./restore-database.sh <backup_file>"
#   exit 1
# fi
#
# if [ ! -f "$BACKUP_FILE" ]; then
#   echo "Backup file not found: $BACKUP_FILE"
#   exit 1
# fi
#
# # Create new database (optional)
# # psql -h localhost -U $DB_USER -c "DROP DATABASE IF EXISTS $DB_NAME;"
# # psql -h localhost -U $DB_USER -c "CREATE DATABASE $DB_NAME;"
#
# # Restore backup
# pg_restore -h localhost -U $DB_USER -d $DB_NAME -c -v "$BACKUP_FILE"
#
# echo "Restore completed from: $BACKUP_FILE"

-- ============================================
-- Pre-Restore Checks
-- ============================================

-- Check current database connections
SELECT
    pid,
    usename,
    application_name,
    client_addr,
    state,
    query_start
FROM pg_stat_activity
WHERE datname = 'towncar_db';

-- Terminate all connections (if needed)
-- WARNING: This will disconnect all users!
-- SELECT pg_terminate_backend(pid)
-- FROM pg_stat_activity
-- WHERE datname = 'towncar_db' AND pid <> pg_backend_pid();

-- ============================================
-- Post-Restore Verification
-- ============================================

-- Verify record counts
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

-- Check for missing indexes
SELECT
    schemaname,
    tablename,
    indexname
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- Verify foreign key constraints
SELECT
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_schema = 'public'
ORDER BY tc.table_name;

-- ============================================
-- Docker Restore Command
-- ============================================

-- If using Docker:
-- cat backup_20250101_120000.sql | docker exec -i your_postgres_container psql -U postgres -d towncar_db

-- ============================================
-- Point-in-Time Recovery (PITR)
-- ============================================

-- PITR requires WAL archiving to be enabled
-- Configuration in postgresql.conf:
-- wal_level = replica
-- archive_mode = on
-- archive_command = 'cp %p /var/lib/postgresql/wal_archive/%f'

-- Restore to specific point in time:
-- pg_restore -h localhost -U postgres -d towncar_db -c backup.backup
-- SELECT pg_wal_replay_pause();
-- -- Check if reached desired point
-- SELECT pg_last_wal_replay_lsn();
-- -- If correct, continue
-- SELECT pg_wal_replay_resume();
