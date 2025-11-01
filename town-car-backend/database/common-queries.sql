-- ============================================
-- Town Car Common Queries
-- Frequently used database queries
-- ============================================

-- ============================================
-- USER MANAGEMENT QUERIES
-- ============================================

-- Get user with complete profile
SELECT
    u.*,
    c.dateOfBirth,
    c.preferredContactTime,
    s.employeeId,
    s.position
FROM users u
LEFT JOIN customers c ON c.userId = u.id
LEFT JOIN staff s ON s.userId = u.id
WHERE u.id = 'user-id-here';

-- Get all customers with vehicle count
SELECT
    u.id,
    u.email,
    u.firstName,
    u.lastName,
    u.loyaltyPoints,
    COUNT(v.id) AS vehicle_count
FROM users u
JOIN customers c ON c.userId = u.id
LEFT JOIN vehicles v ON v.customerId = c.id AND v.isActive = true
WHERE u.role = 'CUSTOMER' AND u.isActive = true
GROUP BY u.id
ORDER BY u.createdAt DESC;

-- Get all staff members with their specializations
SELECT
    u.id,
    u.email,
    u.firstName,
    u.lastName,
    s.employeeId,
    s.position,
    s.department,
    s.specialization,
    s.certifications,
    s.isAvailable
FROM users u
JOIN staff s ON s.userId = u.id
WHERE u.role = 'STAFF' AND u.isActive = true
ORDER BY s.position, u.lastName;

-- ============================================
-- VEHICLE QUERIES
-- ============================================

-- Get all vehicles for a customer with make/model info
SELECT
    v.*,
    vm.name AS make_name,
    vmo.name AS model_name,
    vmo.bodyType,
    vmo.engineType
FROM vehicles v
JOIN vehicle_makes vm ON v.makeId = vm.id
JOIN vehicle_models vmo ON v.modelId = vmo.id
WHERE v.customerId = 'customer-id-here'
  AND v.isActive = true
  AND v.deletedAt IS NULL
ORDER BY v.createdAt DESC;

-- Get vehicles needing insurance renewal (next 30 days)
SELECT
    v.*,
    u.firstName || ' ' || u.lastName AS owner_name,
    u.email,
    u.phone,
    vm.name AS make_name,
    vmo.name AS model_name
FROM vehicles v
JOIN customers c ON v.customerId = c.id
JOIN users u ON c.userId = u.id
JOIN vehicle_makes vm ON v.makeId = vm.id
JOIN vehicle_models vmo ON v.modelId = vmo.id
WHERE v.insuranceExpiryDate BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days'
  AND v.isActive = true
ORDER BY v.insuranceExpiryDate;

-- ============================================
-- APPOINTMENT QUERIES
-- ============================================

-- Get upcoming appointments with full details
SELECT
    a.id,
    a.appointmentNumber,
    a.scheduledAt,
    a.status,
    a.estimatedCost,
    u.firstName || ' ' || u.lastName AS customer_name,
    u.email,
    u.phone,
    v.licensePlate,
    vm.name || ' ' || vmo.name AS vehicle,
    s.firstName || ' ' || s.lastName AS staff_name,
    STRING_AGG(srv.name, ', ') AS services
FROM appointments a
JOIN users u ON a.customerId = u.id
JOIN vehicles v ON a.vehicleId = v.id
JOIN vehicle_makes vm ON v.makeId = vm.id
JOIN vehicle_models vmo ON v.modelId = vmo.id
LEFT JOIN users s ON a.staffId = (SELECT userId FROM staff WHERE id = a.staffId)
LEFT JOIN appointment_services aps ON aps.appointmentId = a.id
LEFT JOIN services srv ON aps.serviceId = srv.id
WHERE a.scheduledAt >= CURRENT_DATE
  AND a.status IN ('PENDING', 'CONFIRMED')
  AND a.deletedAt IS NULL
GROUP BY a.id, u.id, v.id, vm.name, vmo.name, s.id
ORDER BY a.scheduledAt;

-- Get appointment details by appointment number
SELECT
    a.*,
    u.firstName || ' ' || u.lastName AS customer_name,
    u.email,
    u.phone,
    v.licensePlate,
    v.year,
    vm.name AS make,
    vmo.name AS model,
    staff_user.firstName || ' ' || staff_user.lastName AS staff_name
FROM appointments a
JOIN users u ON a.customerId = u.id
JOIN vehicles v ON a.vehicleId = v.id
JOIN vehicle_makes vm ON v.makeId = vm.id
JOIN vehicle_models vmo ON v.modelId = vmo.id
LEFT JOIN staff st ON a.staffId = st.id
LEFT JOIN users staff_user ON st.userId = staff_user.id
WHERE a.appointmentNumber = 'APT-2025-0001';

-- Get appointments for a specific date
SELECT
    a.id,
    a.appointmentNumber,
    a.scheduledAt,
    a.status,
    u.firstName || ' ' || u.lastName AS customer_name,
    v.licensePlate,
    STRING_AGG(srv.name, ', ') AS services
FROM appointments a
JOIN users u ON a.customerId = u.id
JOIN vehicles v ON a.vehicleId = v.id
LEFT JOIN appointment_services aps ON aps.appointmentId = a.id
LEFT JOIN services srv ON aps.serviceId = srv.id
WHERE DATE(a.scheduledAt) = '2025-11-15'
  AND a.deletedAt IS NULL
GROUP BY a.id, u.id, v.licensePlate
ORDER BY a.scheduledAt;

-- Get staff workload for date range
SELECT
    staff_user.firstName || ' ' || staff_user.lastName AS staff_name,
    COUNT(a.id) AS appointment_count,
    SUM(a.estimatedDuration) AS total_minutes,
    STRING_AGG(DISTINCT a.status::text, ', ') AS statuses
FROM appointments a
JOIN staff st ON a.staffId = st.id
JOIN users staff_user ON st.userId = staff_user.id
WHERE a.scheduledAt BETWEEN '2025-11-01' AND '2025-11-30'
  AND a.deletedAt IS NULL
GROUP BY staff_user.id, staff_user.firstName, staff_user.lastName
ORDER BY appointment_count DESC;

-- ============================================
-- SERVICE QUERIES
-- ============================================

-- Get most popular services
SELECT
    s.id,
    s.name,
    s.category,
    s.basePrice,
    s.duration,
    COUNT(aps.id) AS booking_count,
    SUM(aps.totalPrice) AS total_revenue
FROM services s
LEFT JOIN appointment_services aps ON aps.serviceId = s.id
WHERE s.isActive = true
GROUP BY s.id
ORDER BY booking_count DESC, total_revenue DESC
LIMIT 10;

-- Get services with inventory requirements
SELECT
    s.name AS service_name,
    i.itemName,
    i.itemCode,
    i.quantity AS stock_quantity,
    i.reorderLevel,
    CASE
        WHEN i.quantity <= i.reorderLevel THEN 'LOW STOCK'
        ELSE 'OK'
    END AS stock_status
FROM services s
JOIN inventory_usage iu ON iu.serviceId = s.id
JOIN inventory i ON iu.inventoryId = i.id
WHERE s.isActive = true
GROUP BY s.id, s.name, i.id
ORDER BY s.name, i.itemName;

-- ============================================
-- PAYMENT QUERIES
-- ============================================

-- Get payment summary for date range
SELECT
    DATE(transactionDate) AS date,
    COUNT(*) AS payment_count,
    SUM(CASE WHEN status = 'COMPLETED' THEN totalAmount ELSE 0 END) AS completed_amount,
    SUM(CASE WHEN status = 'PENDING' THEN totalAmount ELSE 0 END) AS pending_amount,
    SUM(CASE WHEN status = 'FAILED' THEN totalAmount ELSE 0 END) AS failed_amount
FROM payments
WHERE transactionDate BETWEEN '2025-11-01' AND '2025-11-30'
GROUP BY DATE(transactionDate)
ORDER BY date DESC;

-- Get unpaid appointments
SELECT
    a.appointmentNumber,
    a.scheduledAt,
    a.actualCost,
    u.firstName || ' ' || u.lastName AS customer_name,
    u.email,
    u.phone
FROM appointments a
JOIN users u ON a.customerId = u.id
LEFT JOIN payments p ON p.appointmentId = a.id
WHERE a.status = 'COMPLETED'
  AND (p.id IS NULL OR p.status != 'COMPLETED')
  AND a.deletedAt IS NULL
ORDER BY a.scheduledAt;

-- Monthly revenue report
SELECT
    TO_CHAR(transactionDate, 'YYYY-MM') AS month,
    COUNT(*) AS transaction_count,
    SUM(amount) AS subtotal,
    SUM(taxAmount) AS tax,
    SUM(totalAmount) AS total_revenue,
    AVG(totalAmount) AS avg_transaction_value
FROM payments
WHERE status = 'COMPLETED'
  AND transactionDate >= CURRENT_DATE - INTERVAL '12 months'
GROUP BY TO_CHAR(transactionDate, 'YYYY-MM')
ORDER BY month DESC;

-- ============================================
-- SERVICE HISTORY QUERIES
-- ============================================

-- Get complete service history for a vehicle
SELECT
    sh.servicedAt,
    sh.mileageAtService,
    s.name AS service_name,
    s.category,
    sh.cost,
    sh.performedBy,
    sh.notes,
    sh.nextServiceDue
FROM service_history sh
JOIN services s ON sh.serviceId = s.id
WHERE sh.vehicleId = 'vehicle-id-here'
ORDER BY sh.servicedAt DESC;

-- Get vehicles due for service
SELECT
    v.id,
    v.licensePlate,
    vm.name || ' ' || vmo.name || ' ' || v.year AS vehicle,
    u.firstName || ' ' || u.lastName AS owner,
    u.email,
    u.phone,
    mr.serviceType,
    mr.dueDate,
    mr.dueMileage,
    v.mileage AS current_mileage
FROM maintenance_reminders mr
JOIN vehicles v ON mr.vehicleId = v.id
JOIN vehicle_makes vm ON v.makeId = vm.id
JOIN vehicle_models vmo ON v.modelId = vmo.id
JOIN customers c ON v.customerId = c.id
JOIN users u ON c.userId = u.id
WHERE mr.isCompleted = false
  AND (mr.dueDate <= CURRENT_DATE + INTERVAL '7 days' OR v.mileage >= mr.dueMileage)
  AND v.isActive = true
ORDER BY mr.dueDate, v.licensePlate;

-- ============================================
-- REVIEW AND RATING QUERIES
-- ============================================

-- Get average ratings by service type
SELECT
    s.category,
    COUNT(r.id) AS review_count,
    ROUND(AVG(r.rating), 2) AS avg_overall_rating,
    ROUND(AVG(r.serviceQuality), 2) AS avg_service_quality,
    ROUND(AVG(r.staffBehavior), 2) AS avg_staff_behavior,
    ROUND(AVG(r.cleanliness), 2) AS avg_cleanliness,
    ROUND(AVG(r.valueForMoney), 2) AS avg_value
FROM reviews r
JOIN appointments a ON r.appointmentId = a.id
JOIN appointment_services aps ON aps.appointmentId = a.id
JOIN services s ON aps.serviceId = s.id
WHERE r.isPublished = true
  AND r.createdAt >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY s.category
ORDER BY avg_overall_rating DESC;

-- Get recent reviews
SELECT
    r.rating,
    r.comment,
    r.createdAt,
    u.firstName || ' ' || u.lastName AS customer_name,
    a.appointmentNumber,
    STRING_AGG(s.name, ', ') AS services
FROM reviews r
JOIN users u ON r.customerId = u.id
JOIN appointments a ON r.appointmentId = a.id
JOIN appointment_services aps ON aps.appointmentId = a.id
JOIN services s ON aps.serviceId = s.id
WHERE r.isPublished = true
GROUP BY r.id, u.id, a.appointmentNumber
ORDER BY r.createdAt DESC
LIMIT 10;

-- ============================================
-- LOYALTY PROGRAM QUERIES
-- ============================================

-- Get top loyalty customers
SELECT
    u.id,
    u.firstName || ' ' || u.lastName AS customer_name,
    u.email,
    u.loyaltyPoints,
    COUNT(DISTINCT a.id) AS total_appointments,
    SUM(CASE WHEN p.status = 'COMPLETED' THEN p.totalAmount ELSE 0 END) AS total_spent
FROM users u
JOIN appointments a ON a.customerId = u.id
LEFT JOIN payments p ON p.appointmentId = a.id
WHERE u.role = 'CUSTOMER'
  AND u.isActive = true
GROUP BY u.id
ORDER BY u.loyaltyPoints DESC, total_spent DESC
LIMIT 20;

-- Get loyalty transaction history for a customer
SELECT
    lt.type,
    lt.points,
    lt.description,
    lt.createdAt,
    a.appointmentNumber
FROM loyalty_transactions lt
LEFT JOIN appointments a ON lt.appointmentId = a.id
WHERE lt.userId = 'user-id-here'
ORDER BY lt.createdAt DESC;

-- ============================================
-- INVENTORY QUERIES
-- ============================================

-- Get low stock items
SELECT
    i.itemCode,
    i.itemName,
    i.category,
    i.quantity,
    i.reorderLevel,
    i.reorderQuantity,
    i.supplier,
    i.unitPrice
FROM inventory i
WHERE i.quantity <= i.reorderLevel
  AND i.isActive = true
ORDER BY (i.reorderLevel - i.quantity) DESC;

-- Get inventory usage report
SELECT
    i.itemName,
    i.category,
    COUNT(iu.id) AS usage_count,
    SUM(iu.quantity) AS total_quantity_used,
    SUM(iu.quantity * i.unitPrice) AS total_cost
FROM inventory_usage iu
JOIN inventory i ON iu.inventoryId = i.id
WHERE iu.usedAt >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY i.id
ORDER BY total_quantity_used DESC;

-- ============================================
-- NOTIFICATION QUERIES
-- ============================================

-- Get pending notifications
SELECT
    n.id,
    n.type,
    n.title,
    n.message,
    n.scheduledFor,
    u.email,
    u.phone
FROM notifications n
JOIN users u ON n.userId = u.id
WHERE n.status = 'PENDING'
  AND (n.scheduledFor IS NULL OR n.scheduledFor <= NOW())
ORDER BY n.scheduledFor NULLS FIRST, n.createdAt
LIMIT 100;

-- Get unread notifications for a user
SELECT
    n.id,
    n.type,
    n.title,
    n.message,
    n.createdAt
FROM notifications n
WHERE n.userId = 'user-id-here'
  AND n.readAt IS NULL
ORDER BY n.createdAt DESC;

-- ============================================
-- DASHBOARD STATISTICS
-- ============================================

-- Get today's appointments
SELECT
    status,
    COUNT(*) AS count
FROM appointments
WHERE DATE(scheduledAt) = CURRENT_DATE
  AND deletedAt IS NULL
GROUP BY status;

-- Get monthly statistics
SELECT
    (SELECT COUNT(*) FROM appointments WHERE DATE_TRUNC('month', scheduledAt) = DATE_TRUNC('month', CURRENT_DATE)) AS appointments_this_month,
    (SELECT COUNT(*) FROM appointments WHERE status = 'COMPLETED' AND DATE_TRUNC('month', completedAt) = DATE_TRUNC('month', CURRENT_DATE)) AS completed_this_month,
    (SELECT SUM(totalAmount) FROM payments WHERE status = 'COMPLETED' AND DATE_TRUNC('month', transactionDate) = DATE_TRUNC('month', CURRENT_DATE)) AS revenue_this_month,
    (SELECT COUNT(*) FROM users WHERE role = 'CUSTOMER' AND DATE_TRUNC('month', createdAt) = DATE_TRUNC('month', CURRENT_DATE)) AS new_customers_this_month,
    (SELECT AVG(rating) FROM reviews WHERE DATE_TRUNC('month', createdAt) = DATE_TRUNC('month', CURRENT_DATE)) AS avg_rating_this_month;
