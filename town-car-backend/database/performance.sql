-- ============================================
-- Town Car Database Performance Tuning
-- PostgreSQL Optimization Queries
-- ============================================

-- ============================================
-- 1. ANALYZE & VACUUM
-- ============================================

-- Update statistics for query planner
ANALYZE;

-- Analyze specific tables
ANALYZE users;
ANALYZE appointments;
ANALYZE vehicles;
ANALYZE payments;

-- Vacuum to reclaim storage
VACUUM;

-- Vacuum with analyze
VACUUM ANALYZE;

-- Full vacuum (requires exclusive lock)
-- VACUUM FULL;

-- ============================================
-- 2. INDEX OPTIMIZATION
-- ============================================

-- Check missing indexes (tables with sequential scans)
SELECT
    schemaname,
    tablename,
    seq_scan,
    seq_tup_read,
    idx_scan,
    seq_tup_read / seq_scan AS avg_seq_tup_read
FROM pg_stat_user_tables
WHERE seq_scan > 0
ORDER BY seq_tup_read DESC
LIMIT 20;

-- Check unused indexes
SELECT
    schemaname,
    tablename,
    indexname,
    idx_scan,
    idx_tup_read,
    idx_tup_fetch,
    pg_size_pretty(pg_relation_size(indexrelid)) AS index_size
FROM pg_stat_user_indexes
WHERE idx_scan = 0
    AND indexrelname NOT LIKE '%_pkey'
ORDER BY pg_relation_size(indexrelid) DESC;

-- Create composite indexes for common queries
-- Appointments by customer and date range
CREATE INDEX IF NOT EXISTS idx_appointments_customer_scheduled
ON appointments(customerId, scheduledAt DESC) WHERE deletedAt IS NULL;

-- Appointments by staff and status
CREATE INDEX IF NOT EXISTS idx_appointments_staff_status
ON appointments(staffId, status) WHERE deletedAt IS NULL;

-- Vehicles by customer
CREATE INDEX IF NOT EXISTS idx_vehicles_customer_active
ON vehicles(customerId) WHERE isActive = true AND deletedAt IS NULL;

-- Payments by status and date
CREATE INDEX IF NOT EXISTS idx_payments_status_date
ON payments(status, transactionDate DESC);

-- Notifications by user and status
CREATE INDEX IF NOT EXISTS idx_notifications_user_status
ON notifications(userId, status, createdAt DESC);

-- Service history by vehicle and date
CREATE INDEX IF NOT EXISTS idx_service_history_vehicle_date
ON service_history(vehicleId, servicedAt DESC);

-- Partial index for pending appointments
CREATE INDEX IF NOT EXISTS idx_appointments_pending
ON appointments(scheduledAt) WHERE status = 'PENDING' AND deletedAt IS NULL;

-- ============================================
-- 3. QUERY PERFORMANCE ANALYSIS
-- ============================================

-- Find slow queries
SELECT
    query,
    calls,
    total_time,
    mean_time,
    max_time,
    stddev_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 20;

-- Check table bloat
SELECT
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS total_size,
    pg_size_pretty(pg_relation_size(schemaname||'.'||tablename)) AS table_size,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename) - pg_relation_size(schemaname||'.'||tablename)) AS index_size,
    ROUND(100 * pg_total_relation_size(schemaname||'.'||tablename) / SUM(pg_total_relation_size(schemaname||'.'||tablename)) OVER (), 2) AS percent_of_db
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Cache hit ratio (should be > 99%)
SELECT
    'cache hit rate' AS metric,
    ROUND(sum(blks_hit) / NULLIF(sum(blks_hit) + sum(blks_read), 0) * 100, 2) AS percentage
FROM pg_stat_database;

-- Index hit ratio (should be > 99%)
SELECT
    'index hit rate' AS metric,
    ROUND(sum(idx_blks_hit) / NULLIF(sum(idx_blks_hit) + sum(idx_blks_read), 0) * 100, 2) AS percentage
FROM pg_statio_user_indexes;

-- ============================================
-- 4. CONNECTION MANAGEMENT
-- ============================================

-- Current connections
SELECT
    datname,
    count(*) AS connections
FROM pg_stat_activity
GROUP BY datname
ORDER BY connections DESC;

-- Connection details
SELECT
    pid,
    usename,
    application_name,
    client_addr,
    state,
    state_change,
    query_start,
    LEFT(query, 100) AS query_preview
FROM pg_stat_activity
WHERE datname = 'towncar_db'
ORDER BY query_start;

-- Kill long-running queries (> 5 minutes)
-- SELECT pg_terminate_backend(pid)
-- FROM pg_stat_activity
-- WHERE state = 'active'
--   AND query_start < NOW() - INTERVAL '5 minutes'
--   AND pid <> pg_backend_pid();

-- ============================================
-- 5. TABLE STATISTICS
-- ============================================

-- Row estimates and accuracy
SELECT
    schemaname,
    tablename,
    n_live_tup AS estimated_rows,
    last_vacuum,
    last_autovacuum,
    last_analyze,
    last_autoanalyze
FROM pg_stat_user_tables
ORDER BY n_live_tup DESC;

-- Dead tuples that need vacuuming
SELECT
    schemaname,
    tablename,
    n_dead_tup,
    n_live_tup,
    ROUND(n_dead_tup * 100.0 / NULLIF(n_live_tup, 0), 2) AS dead_percentage,
    last_autovacuum
FROM pg_stat_user_tables
WHERE n_dead_tup > 0
ORDER BY n_dead_tup DESC;

-- ============================================
-- 6. REINDEX (if needed)
-- ============================================

-- Reindex all indexes on a table
-- REINDEX TABLE appointments;

-- Reindex specific index
-- REINDEX INDEX idx_appointments_customer_scheduled;

-- Reindex entire database (during maintenance window)
-- REINDEX DATABASE towncar_db;

-- ============================================
-- 7. EXPLAIN ANALYZE Examples
-- ============================================

-- Analyze query execution plan for appointments
EXPLAIN ANALYZE
SELECT a.*, u.firstName, u.lastName, v.licensePlate
FROM appointments a
JOIN users u ON a.customerId = u.id
JOIN vehicles v ON a.vehicleId = v.id
WHERE a.status = 'PENDING'
  AND a.scheduledAt >= CURRENT_DATE
  AND a.deletedAt IS NULL
ORDER BY a.scheduledAt
LIMIT 50;

-- Analyze payment query
EXPLAIN ANALYZE
SELECT
    DATE_TRUNC('month', transactionDate) AS month,
    COUNT(*) AS payment_count,
    SUM(totalAmount) AS total_revenue
FROM payments
WHERE status = 'COMPLETED'
  AND transactionDate >= CURRENT_DATE - INTERVAL '12 months'
GROUP BY DATE_TRUNC('month', transactionDate)
ORDER BY month DESC;

-- ============================================
-- 8. MATERIALIZED VIEWS (for reporting)
-- ============================================

-- Create materialized view for dashboard statistics
CREATE MATERIALIZED VIEW IF NOT EXISTS dashboard_stats AS
SELECT
    (SELECT COUNT(*) FROM appointments WHERE status = 'PENDING') AS pending_appointments,
    (SELECT COUNT(*) FROM appointments WHERE status = 'CONFIRMED') AS confirmed_appointments,
    (SELECT COUNT(*) FROM appointments WHERE status = 'COMPLETED' AND completedAt >= CURRENT_DATE - INTERVAL '30 days') AS completed_last_30_days,
    (SELECT SUM(totalAmount) FROM payments WHERE status = 'COMPLETED' AND transactionDate >= CURRENT_DATE - INTERVAL '30 days') AS revenue_last_30_days,
    (SELECT COUNT(*) FROM users WHERE role = 'CUSTOMER' AND isActive = true) AS active_customers,
    (SELECT COUNT(*) FROM vehicles WHERE isActive = true) AS active_vehicles,
    (SELECT AVG(rating) FROM reviews WHERE createdAt >= CURRENT_DATE - INTERVAL '30 days') AS avg_rating_last_30_days;

-- Refresh materialized view
-- REFRESH MATERIALIZED VIEW dashboard_stats;

-- Create index on materialized view
-- CREATE UNIQUE INDEX ON dashboard_stats (pending_appointments);

-- ============================================
-- 9. PARTITION TABLES (for large datasets)
-- ============================================

-- Example: Partition appointments by date
-- CREATE TABLE appointments_2025_01 PARTITION OF appointments
-- FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

-- CREATE TABLE appointments_2025_02 PARTITION OF appointments
-- FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');

-- ============================================
-- 10. CONFIGURATION RECOMMENDATIONS
-- ============================================

-- Check current configuration
SHOW shared_buffers;
SHOW work_mem;
SHOW maintenance_work_mem;
SHOW effective_cache_size;
SHOW max_connections;

-- Recommended settings for medium workload:
-- shared_buffers = 256MB
-- work_mem = 4MB
-- maintenance_work_mem = 64MB
-- effective_cache_size = 1GB
-- max_connections = 100

-- ============================================
-- 11. MONITORING QUERIES
-- ============================================

-- Check replication lag (if using replication)
SELECT
    application_name,
    state,
    sync_state,
    pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn) AS lag_bytes,
    write_lag,
    flush_lag,
    replay_lag
FROM pg_stat_replication;

-- Check locks
SELECT
    locktype,
    relation::regclass,
    mode,
    transactionid,
    pid,
    granted
FROM pg_locks
WHERE NOT granted;

-- Blocking queries
SELECT
    blocked_locks.pid AS blocked_pid,
    blocked_activity.usename AS blocked_user,
    blocking_locks.pid AS blocking_pid,
    blocking_activity.usename AS blocking_user,
    blocked_activity.query AS blocked_statement,
    blocking_activity.query AS blocking_statement
FROM pg_catalog.pg_locks blocked_locks
JOIN pg_catalog.pg_stat_activity blocked_activity ON blocked_activity.pid = blocked_locks.pid
JOIN pg_catalog.pg_locks blocking_locks
    ON blocking_locks.locktype = blocked_locks.locktype
    AND blocking_locks.database IS NOT DISTINCT FROM blocked_locks.database
    AND blocking_locks.relation IS NOT DISTINCT FROM blocked_locks.relation
    AND blocking_locks.page IS NOT DISTINCT FROM blocked_locks.page
    AND blocking_locks.tuple IS NOT DISTINCT FROM blocked_locks.tuple
    AND blocking_locks.virtualxid IS NOT DISTINCT FROM blocked_locks.virtualxid
    AND blocking_locks.transactionid IS NOT DISTINCT FROM blocked_locks.transactionid
    AND blocking_locks.classid IS NOT DISTINCT FROM blocked_locks.classid
    AND blocking_locks.objid IS NOT DISTINCT FROM blocked_locks.objid
    AND blocking_locks.objsubid IS NOT DISTINCT FROM blocked_locks.objsubid
    AND blocking_locks.pid != blocked_locks.pid
JOIN pg_catalog.pg_stat_activity blocking_activity ON blocking_activity.pid = blocking_locks.pid
WHERE NOT blocked_locks.granted;
