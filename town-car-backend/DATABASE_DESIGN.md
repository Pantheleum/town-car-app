# Town Car Database Design Documentation

## Overview

This document provides a comprehensive overview of the Town Car mobile application database schema. The database is designed using PostgreSQL and managed through Prisma ORM.

### Database Statistics
- **Total Tables**: 21
- **Total Enums**: 10
- **Database Type**: PostgreSQL
- **ORM**: Prisma
- **Primary Key Strategy**: UUID v4

---

## Table of Contents

1. [Entity Relationship Overview](#entity-relationship-overview)
2. [Core Models](#core-models)
3. [Vehicle Management](#vehicle-management)
4. [Service Management](#service-management)
5. [Appointment Management](#appointment-management)
6. [Payment System](#payment-system)
7. [Supporting Systems](#supporting-systems)
8. [Indexing Strategy](#indexing-strategy)
9. [Data Integrity](#data-integrity)

---

## Entity Relationship Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CORE ENTITIES                            │
│                                                                   │
│  ┌──────┐    ┌──────────┐    ┌───────┐                         │
│  │ User │───▶│ Customer │───▶│Vehicle│                          │
│  └──┬───┘    └──────────┘    └───┬───┘                          │
│     │                             │                              │
│     ├──▶ Staff                    │                              │
│     ├──▶ Address                  │                              │
│     └──▶ AuditLog                 │                              │
└─────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                     APPOINTMENT WORKFLOW                         │
│                                                                   │
│    Appointment ──▶ AppointmentService ◀── Service               │
│         │                                                         │
│         ├──▶ Payment                                             │
│         ├──▶ Review                                              │
│         └──▶ Document                                            │
└─────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SUPPORTING SYSTEMS                            │
│                                                                   │
│  • Notifications        • ServiceHistory                         │
│  • LoyaltyTransactions  • MaintenanceReminders                   │
│  • Inventory            • StaffSchedule                          │
│  • Documents            • PaymentMethods                         │
└─────────────────────────────────────────────────────────────────┘
```

---

## Core Models

### 1. User Table

**Purpose**: Central authentication and user management

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique user identifier |
| email | String | UNIQUE, NOT NULL | User email address |
| phone | String | UNIQUE, NULLABLE | User phone number |
| passwordHash | String | NOT NULL | Bcrypt hashed password |
| firstName | String | NOT NULL | User's first name |
| lastName | String | NOT NULL | User's last name |
| role | UserRole | DEFAULT: CUSTOMER | User role (CUSTOMER, STAFF, ADMIN, MANAGER) |
| isActive | Boolean | DEFAULT: true | Account active status |
| isVerified | Boolean | DEFAULT: false | Email/phone verification status |
| loyaltyPoints | Int | DEFAULT: 0 | Accumulated loyalty points |
| profileImage | String | NULLABLE | Profile image URL |
| lastLoginAt | DateTime | NULLABLE | Last login timestamp |
| createdAt | DateTime | DEFAULT: now() | Account creation timestamp |
| updatedAt | DateTime | AUTO UPDATE | Last update timestamp |
| deletedAt | DateTime | NULLABLE | Soft delete timestamp |

**Relationships**:
- One-to-One: Customer, Staff
- One-to-Many: Address, Appointment, Review, Notification, LoyaltyTransaction, AuditLog

**Indexes**:
- `email` - Fast user lookup during authentication
- `phone` - Quick phone-based queries
- `role` - Efficient role-based filtering
- `createdAt` - Time-based analytics

---

### 2. Customer Table

**Purpose**: Extended customer-specific information

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Foreign key to User (unique) |
| dateOfBirth | DateTime | Customer date of birth |
| preferredContactTime | String | Preferred time for contact |
| notes | String | Internal notes about customer |
| emergencyContact | String | Emergency contact name |
| emergencyPhone | String | Emergency contact phone |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

**Relationships**:
- One-to-One: User
- One-to-Many: Vehicle

---

### 3. Staff Table

**Purpose**: Staff and mechanic information

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Foreign key to User (unique) |
| employeeId | String | Unique employee identifier |
| position | String | Job position/title |
| department | String | Department assignment |
| hireDate | DateTime | Employment start date |
| hourlyRate | Decimal(10,2) | Hourly compensation rate |
| specialization | String[] | Array of specializations |
| certifications | String[] | Professional certifications |
| isAvailable | Boolean | Current availability status |
| terminationDate | DateTime | Employment end date (if applicable) |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

**Relationships**:
- One-to-One: User
- One-to-Many: Appointment, StaffSchedule

---

### 4. Address Table

**Purpose**: User addresses for billing and service locations

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Foreign key to User |
| addressType | String | HOME, WORK, BILLING |
| street | String | Street address |
| city | String | City name |
| state | String | State/province |
| postalCode | String | ZIP/postal code |
| country | String | Country (default: USA) |
| isDefault | Boolean | Default address flag |
| latitude | Float | Geolocation coordinate |
| longitude | Float | Geolocation coordinate |
| instructions | String | Delivery/access instructions |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

---

## Vehicle Management

### 5. VehicleMake Table

**Purpose**: Vehicle manufacturer catalog

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| name | String | Make name (e.g., Toyota, Honda) |
| country | String | Country of origin |
| logoUrl | String | Brand logo image URL |
| isActive | Boolean | Active status |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

**Relationships**:
- One-to-Many: VehicleModel, Vehicle

---

### 6. VehicleModel Table

**Purpose**: Specific vehicle models

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| makeId | UUID | Foreign key to VehicleMake |
| name | String | Model name (e.g., Camry, Accord) |
| year | Int | Model year |
| bodyType | String | Sedan, SUV, Truck, etc. |
| engineType | String | Gasoline, Diesel, Electric, Hybrid |
| isActive | Boolean | Active status |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

**Unique Constraint**: `[makeId, name, year]`

**Relationships**:
- Many-to-One: VehicleMake
- One-to-Many: Vehicle

---

### 7. Vehicle Table

**Purpose**: Customer-owned vehicles

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Foreign key to Customer |
| makeId | UUID | Foreign key to VehicleMake |
| modelId | UUID | Foreign key to VehicleModel |
| vin | String | Vehicle Identification Number (unique) |
| licensePlate | String | License plate number (unique) |
| year | Int | Manufacturing year |
| color | String | Vehicle color |
| mileage | Int | Current mileage |
| fuelType | String | Fuel type |
| transmissionType | String | Manual/Automatic |
| engineSize | String | Engine displacement |
| nickname | String | Customer-defined nickname |
| purchaseDate | DateTime | Date of purchase |
| insuranceProvider | String | Insurance company name |
| insurancePolicyNumber | String | Policy number |
| insuranceExpiryDate | DateTime | Insurance expiration date |
| insuranceStatus | VehicleInsuranceStatus | ACTIVE, EXPIRED, PENDING, CANCELLED |
| registrationNumber | String | Registration number |
| registrationExpiry | DateTime | Registration expiration |
| notes | String | Additional notes |
| isActive | Boolean | Active status |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |
| deletedAt | DateTime | Soft delete timestamp |

**Relationships**:
- Many-to-One: Customer, VehicleMake, VehicleModel
- One-to-Many: Appointment, ServiceHistory, MaintenanceReminder, Document

**Indexes**: `customerId`, `makeId`, `modelId`, `vin`, `licensePlate`

---

## Service Management

### 8. Service Table

**Purpose**: Service catalog and offerings

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| name | String | Service name |
| description | String | Detailed description |
| category | ServiceCategory | Service category enum |
| basePrice | Decimal(10,2) | Base price |
| duration | Int | Estimated duration (minutes) |
| isActive | Boolean | Active status |
| requiresInspection | Boolean | Inspection requirement flag |
| warrantyDuration | Int | Warranty period (days) |
| imageUrl | String | Service image URL |
| popularityScore | Int | Popularity metric |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

**Service Categories**:
- OIL_CHANGE
- BRAKE_SERVICE
- TIRE_SERVICE
- ENGINE_REPAIR
- TRANSMISSION
- ELECTRICAL
- AC_HEATING
- INSPECTION
- DETAILING
- DIAGNOSTIC
- BATTERY
- ALIGNMENT
- SUSPENSION
- EXHAUST
- OTHER

**Relationships**:
- One-to-Many: AppointmentService, PackageService, InventoryUsage, ServiceHistory

---

### 9. ServicePackage Table

**Purpose**: Bundled service offerings

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| name | String | Package name |
| description | String | Package description |
| totalPrice | Decimal(10,2) | Bundle price |
| discountPercent | Decimal(5,2) | Discount percentage |
| isActive | Boolean | Active status |
| validFrom | DateTime | Start date of validity |
| validUntil | DateTime | End date of validity |
| imageUrl | String | Package image |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

**Relationships**:
- One-to-Many: PackageService

---

### 10. PackageService Table

**Purpose**: Junction table for packages and services

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| packageId | UUID | Foreign key to ServicePackage |
| serviceId | UUID | Foreign key to Service |
| quantity | Int | Number of times included |
| customPrice | Decimal(10,2) | Override price (optional) |
| isOptional | Boolean | Optional service flag |
| displayOrder | Int | Display ordering |
| createdAt | DateTime | Record creation |

**Unique Constraint**: `[packageId, serviceId]`

---

## Appointment Management

### 11. Appointment Table

**Purpose**: Core appointment scheduling and management

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| appointmentNumber | String | Unique appointment reference |
| customerId | UUID | Foreign key to User |
| vehicleId | UUID | Foreign key to Vehicle |
| staffId | UUID | Foreign key to Staff (nullable) |
| scheduledAt | DateTime | Scheduled date and time |
| completedAt | DateTime | Completion timestamp |
| status | AppointmentStatus | Appointment status |
| estimatedCost | Decimal(10,2) | Estimated cost |
| actualCost | Decimal(10,2) | Final cost |
| estimatedDuration | Int | Estimated duration (minutes) |
| actualDuration | Int | Actual duration (minutes) |
| notes | String | Customer notes |
| internalNotes | String | Staff notes (internal) |
| cancellationReason | String | Reason for cancellation |
| reminderSent | Boolean | Reminder notification flag |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |
| deletedAt | DateTime | Soft delete timestamp |

**Appointment Statuses**:
- PENDING - Awaiting confirmation
- CONFIRMED - Confirmed by customer/staff
- IN_PROGRESS - Service in progress
- COMPLETED - Service completed
- CANCELLED - Cancelled appointment
- NO_SHOW - Customer didn't show up

**Relationships**:
- Many-to-One: User (customer), Vehicle, Staff
- One-to-Many: AppointmentService, Payment, Review, Document

**Indexes**: `customerId`, `vehicleId`, `staffId`, `scheduledAt`, `status`, `appointmentNumber`

---

### 12. AppointmentService Table

**Purpose**: Junction table linking appointments to services (many-to-many)

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| appointmentId | UUID | Foreign key to Appointment |
| serviceId | UUID | Foreign key to Service |
| quantity | Int | Service quantity |
| unitPrice | Decimal(10,2) | Price per unit |
| totalPrice | Decimal(10,2) | Total line item price |
| discount | Decimal(10,2) | Applied discount |
| taxAmount | Decimal(10,2) | Tax amount |
| notes | String | Service-specific notes |
| isCompleted | Boolean | Completion status |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

**Unique Constraint**: `[appointmentId, serviceId]`

---

### 13. ServiceHistory Table

**Purpose**: Historical record of services performed on vehicles

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| vehicleId | UUID | Foreign key to Vehicle |
| serviceId | UUID | Foreign key to Service |
| appointmentId | UUID | Foreign key to Appointment (optional) |
| servicedAt | DateTime | Service date |
| mileageAtService | Int | Vehicle mileage at service |
| cost | Decimal(10,2) | Service cost |
| performedBy | String | Mechanic/staff name |
| notes | String | Service notes |
| nextServiceDue | DateTime | Next recommended service date |
| nextServiceMileage | Int | Next service mileage |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

**Indexes**: `vehicleId`, `serviceId`, `servicedAt`

---

## Payment System

### 14. Payment Table

**Purpose**: Payment transactions and processing

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| appointmentId | UUID | Foreign key to Appointment |
| amount | Decimal(10,2) | Payment amount (pre-tax) |
| taxAmount | Decimal(10,2) | Tax amount |
| totalAmount | Decimal(10,2) | Total amount (amount + tax) |
| currency | String | Currency code (default: USD) |
| status | PaymentStatus | Payment status |
| method | PaymentMethodType | Payment method used |
| paymentMethodId | UUID | Foreign key to PaymentMethod |
| stripePaymentId | String | Stripe payment intent ID |
| stripeInvoiceId | String | Stripe invoice ID |
| transactionDate | DateTime | Transaction timestamp |
| paidAt | DateTime | Payment completion time |
| refundedAt | DateTime | Refund timestamp |
| refundAmount | Decimal(10,2) | Refunded amount |
| refundReason | String | Refund reason |
| notes | String | Payment notes |
| receiptUrl | String | Receipt download URL |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

**Payment Statuses**:
- PENDING - Payment initiated
- PROCESSING - Payment being processed
- COMPLETED - Payment successful
- FAILED - Payment failed
- REFUNDED - Payment refunded
- CANCELLED - Payment cancelled

**Payment Methods**:
- CREDIT_CARD
- DEBIT_CARD
- CASH
- BANK_TRANSFER
- MOBILE_PAYMENT
- LOYALTY_POINTS

**Indexes**: `appointmentId`, `status`, `transactionDate`, `stripePaymentId`

---

### 15. PaymentMethod Table

**Purpose**: Stored payment methods for customers

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| userId | String | User identifier |
| type | PaymentMethodType | Payment method type |
| isDefault | Boolean | Default payment method |
| cardLast4 | String | Last 4 digits of card |
| cardBrand | String | Card brand (Visa, Mastercard, etc.) |
| cardExpMonth | Int | Card expiration month |
| cardExpYear | Int | Card expiration year |
| stripePaymentMethodId | String | Stripe payment method ID |
| bankName | String | Bank name (for bank transfers) |
| accountLast4 | String | Last 4 digits of account |
| billingAddress | String | Billing address |
| isActive | Boolean | Active status |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

**Relationships**:
- One-to-Many: Payment

---

## Supporting Systems

### 16. LoyaltyTransaction Table

**Purpose**: Loyalty points tracking

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Foreign key to User |
| type | LoyaltyTransactionType | Transaction type |
| points | Int | Points amount (positive or negative) |
| description | String | Transaction description |
| appointmentId | UUID | Related appointment (optional) |
| expiresAt | DateTime | Point expiration date |
| createdAt | DateTime | Transaction timestamp |

**Transaction Types**:
- EARNED - Points earned
- REDEEMED - Points used
- EXPIRED - Points expired
- ADJUSTMENT - Manual adjustment

---

### 17. Review Table

**Purpose**: Customer reviews and feedback

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| appointmentId | UUID | Foreign key to Appointment |
| customerId | UUID | Foreign key to User |
| rating | Int | Overall rating (1-5) |
| comment | String | Review comment |
| serviceQuality | Int | Service quality rating (1-5) |
| staffBehavior | Int | Staff behavior rating (1-5) |
| cleanliness | Int | Cleanliness rating (1-5) |
| valueForMoney | Int | Value rating (1-5) |
| isPublished | Boolean | Published status |
| response | String | Management response |
| respondedAt | DateTime | Response timestamp |
| createdAt | DateTime | Review creation |
| updatedAt | DateTime | Last update |

**Unique Constraint**: `appointmentId` (one review per appointment)

---

### 18. Notification Table

**Purpose**: Push notifications and alerts

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Foreign key to User |
| type | NotificationType | Notification type |
| status | NotificationStatus | Delivery status |
| title | String | Notification title |
| message | String | Notification message |
| data | JSON | Additional structured data |
| scheduledFor | DateTime | Scheduled send time |
| sentAt | DateTime | Actual send time |
| readAt | DateTime | Read timestamp |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

**Notification Types**:
- APPOINTMENT_REMINDER
- APPOINTMENT_CONFIRMED
- APPOINTMENT_CANCELLED
- SERVICE_COMPLETED
- PAYMENT_RECEIVED
- LOYALTY_POINTS_EARNED
- MAINTENANCE_DUE
- PROMOTION
- GENERAL

**Indexes**: `userId`, `status`, `scheduledFor`, `createdAt`

---

### 19. MaintenanceReminder Table

**Purpose**: Vehicle maintenance reminders

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| vehicleId | UUID | Foreign key to Vehicle |
| serviceType | String | Type of maintenance |
| description | String | Reminder description |
| dueDate | DateTime | Due date |
| dueMileage | Int | Due mileage |
| reminderSent | Boolean | Reminder sent flag |
| lastReminderSent | DateTime | Last reminder timestamp |
| isCompleted | Boolean | Completion status |
| completedAt | DateTime | Completion timestamp |
| notes | String | Additional notes |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

**Indexes**: `vehicleId`, `dueDate`, `isCompleted`

---

### 20. Inventory Table

**Purpose**: Parts and supplies inventory management

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| itemName | String | Item name |
| itemCode | String | Unique item code/SKU |
| description | String | Item description |
| category | String | Item category |
| quantity | Int | Current stock quantity |
| unitPrice | Decimal(10,2) | Unit price |
| reorderLevel | Int | Reorder threshold |
| reorderQuantity | Int | Reorder amount |
| supplier | String | Supplier name |
| location | String | Storage location |
| expiryDate | DateTime | Expiration date |
| isActive | Boolean | Active status |
| lastRestocked | DateTime | Last restock date |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

**Indexes**: `itemCode`, `category`, `quantity`

---

### 21. InventoryUsage Table

**Purpose**: Track inventory consumption

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| inventoryId | UUID | Foreign key to Inventory |
| serviceId | UUID | Foreign key to Service |
| quantity | Int | Quantity used |
| usedAt | DateTime | Usage timestamp |
| usedBy | String | Staff member |
| notes | String | Usage notes |
| createdAt | DateTime | Record creation |

---

### 22. StaffSchedule Table

**Purpose**: Staff availability and scheduling

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| staffId | UUID | Foreign key to Staff |
| date | DateTime | Schedule date |
| startTime | DateTime | Shift start time |
| endTime | DateTime | Shift end time |
| status | StaffScheduleStatus | Schedule status |
| breakStart | DateTime | Break start time |
| breakEnd | DateTime | Break end time |
| notes | String | Schedule notes |
| createdAt | DateTime | Record creation |
| updatedAt | DateTime | Last update |

**Schedule Statuses**:
- AVAILABLE
- BUSY
- BREAK
- OFF_DUTY

---

### 23. Document Table

**Purpose**: Document storage and management

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| type | DocumentType | Document type |
| title | String | Document title |
| description | String | Document description |
| fileUrl | String | File storage URL |
| fileName | String | Original file name |
| fileSize | Int | File size in bytes |
| mimeType | String | MIME type |
| appointmentId | UUID | Related appointment (optional) |
| vehicleId | UUID | Related vehicle (optional) |
| uploadedBy | String | Uploader user ID |
| isPublic | Boolean | Public access flag |
| expiryDate | DateTime | Document expiration |
| metadata | JSON | Additional metadata |
| createdAt | DateTime | Upload timestamp |
| updatedAt | DateTime | Last update |

**Document Types**:
- INVOICE
- RECEIPT
- ESTIMATE
- SERVICE_REPORT
- INSPECTION_REPORT
- WARRANTY
- INSURANCE
- REGISTRATION
- OTHER

---

### 24. AuditLog Table

**Purpose**: System audit trail

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Foreign key to User |
| action | String | Action performed |
| entityType | String | Entity type affected |
| entityId | String | Entity ID affected |
| changes | JSON | Before/after data |
| ipAddress | String | User IP address |
| userAgent | String | User agent string |
| metadata | JSON | Additional context |
| createdAt | DateTime | Action timestamp |

**Indexes**: `userId`, `entityType`, `entityId`, `createdAt`

---

## Indexing Strategy

### Primary Indexes (Automatic)
- All tables have UUID primary key with automatic index

### Foreign Key Indexes
All foreign key columns are indexed for optimal JOIN performance:
- `userId` in Customer, Staff, Address, etc.
- `customerId` in Vehicle
- `vehicleId` in Appointment, ServiceHistory
- `appointmentId` in Payment, Review, AppointmentService

### Search and Filter Indexes
- **User**: `email`, `phone`, `role`, `createdAt`
- **Vehicle**: `vin`, `licensePlate`, `makeId`, `modelId`
- **Appointment**: `appointmentNumber`, `status`, `scheduledAt`
- **Payment**: `status`, `transactionDate`, `stripePaymentId`
- **Service**: `category`, `isActive`
- **Notification**: `status`, `scheduledFor`

### Composite Indexes
- None currently defined, but consider for:
  - `(vehicleId, servicedAt)` on ServiceHistory
  - `(userId, createdAt)` on Notification
  - `(staffId, date, status)` on StaffSchedule

---

## Data Integrity

### Referential Integrity

**Cascade Deletes**:
- User deletion cascades to: Customer, Staff, Address, LoyaltyTransaction, AuditLog, Notification
- Customer deletion cascades to: Vehicle
- Appointment deletion cascades to: AppointmentService, Payment, Review, Document
- Vehicle deletion cascades to: ServiceHistory, MaintenanceReminder, Document

**Restrict Deletes**:
- VehicleMake/VehicleModel cannot be deleted if vehicles exist
- Service cannot be deleted if referenced in appointments

### Unique Constraints
- `User.email`, `User.phone`
- `Vehicle.vin`, `Vehicle.licensePlate`
- `Staff.employeeId`
- `Appointment.appointmentNumber`
- `Inventory.itemCode`
- `VehicleMake.name`
- Composite: `(VehicleModel.makeId, name, year)`
- Composite: `(AppointmentService.appointmentId, serviceId)`
- Composite: `(PackageService.packageId, serviceId)`

### Check Constraints (Application Level)
- Rating values: 1-5
- Points: Cannot be negative (except REDEEMED/ADJUSTMENT types)
- Dates: `scheduledAt` must be in future for new appointments
- Prices: Must be >= 0
- Duration: Must be > 0

### Default Values
- UUIDs auto-generated
- Timestamps auto-managed
- Boolean flags have sensible defaults
- Enums have default values (e.g., UserRole.CUSTOMER)

---

## Query Optimization Notes

### Common Query Patterns

1. **Get User Appointments**
```sql
-- Optimized by indexes on appointments(customerId, scheduledAt)
SELECT * FROM appointments
WHERE customerId = ?
ORDER BY scheduledAt DESC;
```

2. **Get Vehicle Service History**
```sql
-- Optimized by indexes on service_history(vehicleId, servicedAt)
SELECT * FROM service_history
WHERE vehicleId = ?
ORDER BY servicedAt DESC;
```

3. **Find Available Staff**
```sql
-- Optimized by indexes on staff_schedules(date, status)
SELECT * FROM staff_schedules
WHERE date = ? AND status = 'AVAILABLE';
```

4. **Pending Payments**
```sql
-- Optimized by index on payments(status)
SELECT * FROM payments
WHERE status = 'PENDING';
```

### Recommendations

1. **Pagination**: Always use LIMIT/OFFSET for list queries
2. **Date Ranges**: Use indexed date columns for filtering
3. **Soft Deletes**: Filter by `deletedAt IS NULL` in application queries
4. **Aggregations**: Consider materialized views for complex analytics
5. **Full-Text Search**: Implement PostgreSQL full-text search for service/vehicle search

---

## Backup and Maintenance

### Backup Strategy
- Daily full backups
- Hourly incremental backups
- Point-in-time recovery enabled
- Off-site backup storage

### Maintenance Tasks
- Weekly VACUUM ANALYZE
- Monthly REINDEX
- Quarterly statistics update
- Regular audit log archival (>90 days)

---

## Security Considerations

1. **Sensitive Data**:
   - Passwords are hashed (bcrypt)
   - Payment methods tokenized via Stripe
   - PII encrypted at rest

2. **Access Control**:
   - Role-based access control (RBAC)
   - Row-level security for multi-tenant data
   - Audit logging for all mutations

3. **Data Retention**:
   - Soft deletes for user data (GDPR compliance)
   - Hard delete after retention period
   - Right to be forgotten implementation

---

## Migration Strategy

### Initial Migration
```bash
npx prisma migrate dev --name init
npx prisma generate
npx prisma db seed
```

### Schema Updates
```bash
npx prisma migrate dev --name descriptive_name
npx prisma generate
```

### Production Deployment
```bash
npx prisma migrate deploy
```

---

## Conclusion

This database design provides a robust foundation for the Town Car mobile application with:
- Scalability through proper indexing
- Data integrity through constraints
- Flexibility for future enhancements
- Performance optimization
- Comprehensive audit trail
- Multi-user support with role-based access

The schema is production-ready and follows PostgreSQL and Prisma best practices.
