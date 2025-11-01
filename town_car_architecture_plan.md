# Town Car - Complete Architecture Plan

## Brand: Town Car
## Project: Car Maintenance Center Mobile Application

---

## Table of Contents
1. [System Architecture Overview](#system-architecture-overview)
2. [Application Architecture](#application-architecture)
3. [Database Architecture](#database-architecture)
4. [API Architecture](#api-architecture)
5. [Cloud Infrastructure](#cloud-infrastructure)
6. [Security Architecture](#security-architecture)
7. [Integration Architecture](#integration-architecture)
8. [Deployment Architecture](#deployment-architecture)

---

## 1. System Architecture Overview

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         TOWN CAR                             │
│                    Mobile Applications                       │
├──────────────────────────┬──────────────────────────────────┤
│   Customer App (Flutter) │  Admin App (Flutter)             │
│   - iOS                  │  - iOS                           │
│   - Android              │  - Android                       │
└────────────┬─────────────┴──────────────┬───────────────────┘
             │                            │
             │         HTTPS/REST         │
             │                            │
┌────────────▼────────────────────────────▼───────────────────┐
│                    API Gateway (NGINX)                       │
│                   Load Balancer + SSL                        │
└────────────┬────────────────────────────────────────────────┘
             │
┌────────────▼────────────────────────────────────────────────┐
│              Backend Server (Node.js/Express)                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Auth   │  │Appointment│  │ Customer │  │ Payment  │   │
│  │ Service  │  │  Service  │  │ Service  │  │ Service  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Vehicle  │  │  Service  │  │Inventory │  │   Staff  │   │
│  │ Service  │  │ Catalog   │  │ Service  │  │ Service  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└────────────┬────────────────────────────────────────────────┘
             │
      ┌──────┴─────────┐
      │                │
┌─────▼─────┐    ┌─────▼──────┐
│PostgreSQL │    │   Redis    │
│ Database  │    │   Cache    │
└───────────┘    └────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   External Services                          │
├──────────────┬──────────────┬──────────────┬────────────────┤
│   Firebase   │    Stripe    │   Twilio     │   SendGrid     │
│   (FCM/Auth) │  (Payments)  │    (SMS)     │    (Email)     │
└──────────────┴──────────────┴──────────────┴────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      AWS Cloud Services                      │
├──────────────┬──────────────┬──────────────┬────────────────┤
│     EC2      │     RDS      │      S3      │  CloudFront    │
│  (Servers)   │ (PostgreSQL) │   (Storage)  │     (CDN)      │
└──────────────┴──────────────┴──────────────┴────────────────┘
```

### Architecture Layers

**1. Presentation Layer** (Mobile Apps)
- Customer-facing Flutter app
- Admin/Staff Flutter app
- Responsive UI components
- Offline-first capability

**2. API Gateway Layer**
- NGINX reverse proxy
- Load balancing
- SSL termination
- Rate limiting
- Request routing

**3. Application Layer** (Business Logic)
- Node.js/Express backend
- RESTful API endpoints
- Business logic processing
- Data validation
- Authentication/Authorization

**4. Data Layer**
- PostgreSQL (primary database)
- Redis (caching/sessions)
- S3 (file storage)

**5. Integration Layer**
- Third-party services
- Payment gateway
- Notification services
- Email/SMS services

---

## 2. Application Architecture

### Backend Service Architecture (Microservices-Ready)

```
town-car-backend/
│
├── src/
│   ├── config/
│   │   ├── database.js           # Database configuration
│   │   ├── redis.js              # Redis configuration
│   │   ├── firebase.js           # Firebase setup
│   │   └── aws.js                # AWS services config
│   │
│   ├── middleware/
│   │   ├── auth.js               # JWT authentication
│   │   ├── validation.js         # Request validation
│   │   ├── errorHandler.js       # Error handling
│   │   └── rateLimiter.js        # Rate limiting
│   │
│   ├── services/
│   │   ├── auth/
│   │   │   ├── authController.js
│   │   │   ├── authService.js
│   │   │   └── authRoutes.js
│   │   │
│   │   ├── appointments/
│   │   │   ├── appointmentController.js
│   │   │   ├── appointmentService.js
│   │   │   └── appointmentRoutes.js
│   │   │
│   │   ├── customers/
│   │   │   ├── customerController.js
│   │   │   ├── customerService.js
│   │   │   └── customerRoutes.js
│   │   │
│   │   ├── vehicles/
│   │   │   ├── vehicleController.js
│   │   │   ├── vehicleService.js
│   │   │   └── vehicleRoutes.js
│   │   │
│   │   ├── services/
│   │   │   ├── serviceController.js
│   │   │   ├── serviceService.js
│   │   │   └── serviceRoutes.js
│   │   │
│   │   ├── payments/
│   │   │   ├── paymentController.js
│   │   │   ├── paymentService.js
│   │   │   └── paymentRoutes.js
│   │   │
│   │   ├── inventory/
│   │   │   ├── inventoryController.js
│   │   │   ├── inventoryService.js
│   │   │   └── inventoryRoutes.js
│   │   │
│   │   ├── staff/
│   │   │   ├── staffController.js
│   │   │   ├── staffService.js
│   │   │   └── staffRoutes.js
│   │   │
│   │   └── notifications/
│   │       ├── notificationController.js
│   │       ├── notificationService.js
│   │       └── notificationRoutes.js
│   │
│   ├── models/              # Prisma models
│   │   └── schema.prisma
│   │
│   ├── utils/
│   │   ├── logger.js
│   │   ├── emailService.js
│   │   ├── smsService.js
│   │   └── fileUpload.js
│   │
│   ├── jobs/                # Background jobs
│   │   ├── appointmentReminders.js
│   │   ├── serviceReminders.js
│   │   └── inventoryAlerts.js
│   │
│   └── app.js               # Express app setup
│
├── tests/
│   ├── unit/
│   └── integration/
│
├── docker-compose.yml
├── Dockerfile
├── package.json
└── .env.example
```

### Frontend Architecture (Flutter)

```
town_car_customer_app/
│
├── lib/
│   ├── main.dart
│   │
│   ├── config/
│   │   ├── app_config.dart
│   │   ├── theme.dart
│   │   └── routes.dart
│   │
│   ├── core/
│   │   ├── constants/
│   │   ├── utils/
│   │   └── services/
│   │       ├── api_service.dart
│   │       ├── storage_service.dart
│   │       └── notification_service.dart
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── presentation/
│   │   │   │   ├── pages/
│   │   │   │   └── widgets/
│   │   │   ├── domain/
│   │   │   │   ├── models/
│   │   │   │   └── repositories/
│   │   │   └── data/
│   │   │       └── providers/
│   │   │
│   │   ├── home/
│   │   ├── appointments/
│   │   ├── vehicles/
│   │   ├── services/
│   │   ├── payments/
│   │   └── profile/
│   │
│   ├── shared/
│   │   ├── widgets/
│   │   └── models/
│   │
│   └── state/               # BLoC/Provider
│       ├── auth/
│       ├── appointments/
│       └── vehicles/
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
│
├── pubspec.yaml
└── android/
    └── ios/
```

---

## 3. Database Architecture

### PostgreSQL Database Schema

```sql
-- USERS TABLE (Customers & Staff)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE,
    password_hash VARCHAR(255),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL, -- 'customer', 'staff', 'admin'
    profile_image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    phone_verified BOOLEAN DEFAULT false,
    loyalty_points INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP
);

-- VEHICLES TABLE
CREATE TABLE vehicles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    make VARCHAR(50) NOT NULL,
    model VARCHAR(50) NOT NULL,
    year INTEGER NOT NULL,
    license_plate VARCHAR(20) NOT NULL,
    vin VARCHAR(17),
    color VARCHAR(30),
    current_mileage INTEGER,
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(license_plate)
);

-- SERVICE CATEGORIES
CREATE TABLE service_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon_name VARCHAR(50),
    display_order INTEGER,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SERVICES TABLE
CREATE TABLE services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES service_categories(id),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    base_price DECIMAL(10, 2) NOT NULL,
    duration_minutes INTEGER NOT NULL,
    image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    available_for_booking BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SERVICE PARTS (Many-to-Many)
CREATE TABLE service_parts (
    service_id UUID REFERENCES services(id) ON DELETE CASCADE,
    part_id UUID REFERENCES inventory_items(id),
    quantity INTEGER NOT NULL,
    PRIMARY KEY (service_id, part_id)
);

-- APPOINTMENTS TABLE
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_number VARCHAR(20) UNIQUE NOT NULL,
    user_id UUID REFERENCES users(id),
    vehicle_id UUID REFERENCES vehicles(id),
    scheduled_date DATE NOT NULL,
    scheduled_time TIME NOT NULL,
    duration_minutes INTEGER NOT NULL,
    status VARCHAR(20) NOT NULL, -- 'scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'
    bay_number INTEGER,
    assigned_technician_id UUID REFERENCES users(id),
    customer_notes TEXT,
    staff_notes TEXT,
    total_amount DECIMAL(10, 2),
    payment_status VARCHAR(20), -- 'pending', 'paid', 'refunded'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- APPOINTMENT SERVICES (Many-to-Many)
CREATE TABLE appointment_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_id UUID REFERENCES appointments(id) ON DELETE CASCADE,
    service_id UUID REFERENCES services(id),
    price DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'in_progress', 'completed'
    started_at TIMESTAMP,
    completed_at TIMESTAMP
);

-- SERVICE HISTORY
CREATE TABLE service_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_id UUID REFERENCES appointments(id),
    vehicle_id UUID REFERENCES vehicles(id),
    user_id UUID REFERENCES users(id),
    service_date DATE NOT NULL,
    mileage_at_service INTEGER,
    technician_id UUID REFERENCES users(id),
    total_amount DECIMAL(10, 2),
    warranty_expiry_date DATE,
    next_service_due_date DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PAYMENTS TABLE
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_number VARCHAR(20) UNIQUE NOT NULL,
    appointment_id UUID REFERENCES appointments(id),
    user_id UUID REFERENCES users(id),
    amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL, -- 'cash', 'card', 'paypal', 'apple_pay', 'google_pay'
    payment_status VARCHAR(20) NOT NULL, -- 'pending', 'completed', 'failed', 'refunded'
    transaction_id VARCHAR(255),
    stripe_payment_intent_id VARCHAR(255),
    card_last_four VARCHAR(4),
    paid_at TIMESTAMP,
    refunded_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- INVOICES TABLE
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_number VARCHAR(20) UNIQUE NOT NULL,
    appointment_id UUID REFERENCES appointments(id),
    user_id UUID REFERENCES users(id),
    subtotal DECIMAL(10, 2) NOT NULL,
    tax_amount DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL,
    invoice_date DATE NOT NULL,
    due_date DATE,
    pdf_url TEXT,
    sent_to_email BOOLEAN DEFAULT false,
    sent_to_sms BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- INVENTORY ITEMS
CREATE TABLE inventory_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    sku VARCHAR(50) UNIQUE,
    description TEXT,
    category VARCHAR(50),
    unit_price DECIMAL(10, 2) NOT NULL,
    current_stock INTEGER NOT NULL DEFAULT 0,
    minimum_stock_level INTEGER DEFAULT 10,
    reorder_quantity INTEGER,
    supplier_name VARCHAR(100),
    supplier_contact TEXT,
    last_ordered_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- INVENTORY TRANSACTIONS
CREATE TABLE inventory_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id UUID REFERENCES inventory_items(id),
    transaction_type VARCHAR(20) NOT NULL, -- 'in', 'out', 'adjustment'
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10, 2),
    reference_type VARCHAR(50), -- 'appointment', 'purchase_order', 'adjustment'
    reference_id UUID,
    notes TEXT,
    performed_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- STAFF SCHEDULES
CREATE TABLE staff_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    staff_id UUID REFERENCES users(id),
    schedule_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_available BOOLEAN DEFAULT true,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- NOTIFICATIONS TABLE
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    type VARCHAR(50) NOT NULL, -- 'appointment', 'payment', 'reminder', 'promo'
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB, -- Additional data payload
    is_read BOOLEAN DEFAULT false,
    sent_via_push BOOLEAN DEFAULT false,
    sent_via_email BOOLEAN DEFAULT false,
    sent_via_sms BOOLEAN DEFAULT false,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- LOYALTY REWARDS
CREATE TABLE loyalty_rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    points_required INTEGER NOT NULL,
    reward_type VARCHAR(50), -- 'discount', 'free_service', 'upgrade'
    reward_value DECIMAL(10, 2),
    is_active BOOLEAN DEFAULT true,
    valid_from DATE,
    valid_until DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- LOYALTY TRANSACTIONS
CREATE TABLE loyalty_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    points INTEGER NOT NULL, -- Positive for earn, negative for redeem
    transaction_type VARCHAR(20), -- 'earn', 'redeem', 'expire'
    reference_type VARCHAR(50),
    reference_id UUID,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- REVIEWS & RATINGS
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    appointment_id UUID REFERENCES appointments(id),
    technician_id UUID REFERENCES users(id),
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    is_published BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- BUSINESS SETTINGS
CREATE TABLE settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT NOT NULL,
    data_type VARCHAR(20), -- 'string', 'number', 'boolean', 'json'
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- CREATE INDEXES for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_vehicles_user_id ON vehicles(user_id);
CREATE INDEX idx_vehicles_license_plate ON vehicles(license_plate);
CREATE INDEX idx_appointments_user_id ON appointments(user_id);
CREATE INDEX idx_appointments_vehicle_id ON appointments(vehicle_id);
CREATE INDEX idx_appointments_scheduled_date ON appointments(scheduled_date);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_inventory_items_current_stock ON inventory_items(current_stock);
```

### Database Relationships Diagram

```
users (1) ←──→ (N) vehicles
users (1) ←──→ (N) appointments
users (1) ←──→ (N) payments
users (1) ←──→ (N) notifications
users (1) ←──→ (N) reviews
users (1) ←──→ (N) loyalty_transactions

vehicles (1) ←──→ (N) appointments
vehicles (1) ←──→ (N) service_history

appointments (1) ←──→ (N) appointment_services
appointments (1) ←──→ (1) payments
appointments (1) ←──→ (1) invoices
appointments (1) ←──→ (N) reviews

services (N) ←──→ (N) appointments [via appointment_services]
services (N) ←──→ (N) inventory_items [via service_parts]

service_categories (1) ←──→ (N) services
```

---

## 4. API Architecture

### RESTful API Endpoints

#### Authentication Endpoints
```
POST   /api/v1/auth/register             # Customer registration
POST   /api/v1/auth/login                # User login
POST   /api/v1/auth/logout               # User logout
POST   /api/v1/auth/refresh              # Refresh token
POST   /api/v1/auth/forgot-password      # Request password reset
POST   /api/v1/auth/reset-password       # Reset password
POST   /api/v1/auth/verify-email         # Verify email
POST   /api/v1/auth/verify-phone         # Verify phone
```

#### Customer Endpoints
```
GET    /api/v1/customers                 # List all customers (admin)
GET    /api/v1/customers/:id             # Get customer details
PUT    /api/v1/customers/:id             # Update customer
DELETE /api/v1/customers/:id             # Delete customer
GET    /api/v1/customers/:id/stats       # Get customer statistics
GET    /api/v1/customers/:id/history     # Get service history
```

#### Vehicle Endpoints
```
GET    /api/v1/vehicles                  # List user's vehicles
POST   /api/v1/vehicles                  # Add new vehicle
GET    /api/v1/vehicles/:id              # Get vehicle details
PUT    /api/v1/vehicles/:id              # Update vehicle
DELETE /api/v1/vehicles/:id              # Delete vehicle
GET    /api/v1/vehicles/:id/history      # Get service history
```

#### Service Endpoints
```
GET    /api/v1/services                  # List all services
GET    /api/v1/services/categories       # List categories
GET    /api/v1/services/:id              # Get service details
POST   /api/v1/services                  # Create service (admin)
PUT    /api/v1/services/:id              # Update service (admin)
DELETE /api/v1/services/:id              # Delete service (admin)
GET    /api/v1/services/popular          # Get popular services
```

#### Appointment Endpoints
```
GET    /api/v1/appointments              # List appointments
POST   /api/v1/appointments              # Book appointment
GET    /api/v1/appointments/:id          # Get appointment details
PUT    /api/v1/appointments/:id          # Update appointment
DELETE /api/v1/appointments/:id          # Cancel appointment
GET    /api/v1/appointments/available-slots  # Get available time slots
PUT    /api/v1/appointments/:id/status   # Update status (admin)
POST   /api/v1/appointments/:id/reschedule  # Reschedule
```

#### Payment Endpoints
```
GET    /api/v1/payments                  # List payments
POST   /api/v1/payments                  # Process payment
GET    /api/v1/payments/:id              # Get payment details
POST   /api/v1/payments/stripe/intent    # Create Stripe intent
POST   /api/v1/payments/refund           # Process refund (admin)
```

#### Invoice Endpoints
```
GET    /api/v1/invoices                  # List invoices
GET    /api/v1/invoices/:id              # Get invoice details
GET    /api/v1/invoices/:id/pdf          # Download PDF
POST   /api/v1/invoices/:id/send         # Send invoice via email/SMS
```

#### Inventory Endpoints
```
GET    /api/v1/inventory                 # List inventory items (admin)
POST   /api/v1/inventory                 # Add item (admin)
GET    /api/v1/inventory/:id             # Get item details
PUT    /api/v1/inventory/:id             # Update item (admin)
DELETE /api/v1/inventory/:id             # Delete item (admin)
GET    /api/v1/inventory/low-stock       # Get low stock alerts
POST   /api/v1/inventory/adjust          # Adjust stock (admin)
```

#### Staff Endpoints
```
GET    /api/v1/staff                     # List all staff (admin)
POST   /api/v1/staff                     # Add staff (admin)
GET    /api/v1/staff/:id                 # Get staff details
PUT    /api/v1/staff/:id                 # Update staff (admin)
DELETE /api/v1/staff/:id                 # Delete staff (admin)
GET    /api/v1/staff/:id/schedule        # Get staff schedule
POST   /api/v1/staff/:id/schedule        # Create schedule (admin)
GET    /api/v1/staff/:id/performance     # Get performance stats
```

#### Notification Endpoints
```
GET    /api/v1/notifications             # List notifications
PUT    /api/v1/notifications/:id/read    # Mark as read
PUT    /api/v1/notifications/read-all    # Mark all as read
DELETE /api/v1/notifications/:id         # Delete notification
```

#### Loyalty Endpoints
```
GET    /api/v1/loyalty/points            # Get user points
GET    /api/v1/loyalty/rewards           # List available rewards
POST   /api/v1/loyalty/redeem            # Redeem reward
GET    /api/v1/loyalty/transactions      # Get transaction history
```

#### Review Endpoints
```
GET    /api/v1/reviews                   # List reviews
POST   /api/v1/reviews                   # Create review
GET    /api/v1/reviews/:id               # Get review details
PUT    /api/v1/reviews/:id               # Update review
DELETE /api/v1/reviews/:id               # Delete review
```

#### Reports Endpoints (Admin)
```
GET    /api/v1/reports/revenue           # Revenue report
GET    /api/v1/reports/services          # Services analytics
GET    /api/v1/reports/customers         # Customer statistics
GET    /api/v1/reports/staff             # Staff performance
GET    /api/v1/reports/inventory         # Inventory report
```

#### Settings Endpoints (Admin)
```
GET    /api/v1/settings                  # Get all settings
PUT    /api/v1/settings/:key             # Update setting
```

### API Response Format

**Success Response:**
```json
{
  "success": true,
  "data": {
    // Response data
  },
  "message": "Operation successful"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error message",
    "details": {}
  }
}
```

**Paginated Response:**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

### API Authentication

**JWT Token Structure:**
```json
{
  "userId": "uuid",
  "email": "user@example.com",
  "role": "customer|staff|admin",
  "iat": 1234567890,
  "exp": 1234567890
}
```

**Request Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
X-App-Version: 1.0.0
X-Platform: ios|android
```

---

## 5. Cloud Infrastructure

### AWS Services Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         AWS Cloud                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                    Route 53                           │  │
│  │              DNS Management & Routing                 │  │
│  └──────────────────┬───────────────────────────────────┘  │
│                     │                                        │
│  ┌──────────────────▼───────────────────────────────────┐  │
│  │               CloudFront CDN                          │  │
│  │        Global Content Delivery Network               │  │
│  └──────────────────┬───────────────────────────────────┘  │
│                     │                                        │
│  ┌──────────────────▼───────────────────────────────────┐  │
│  │        Application Load Balancer (ALB)               │  │
│  │              SSL Termination                          │  │
│  └──────────────────┬───────────────────────────────────┘  │
│                     │                                        │
│  ┌──────────────────▼───────────────────────────────────┐  │
│  │              EC2 Auto Scaling Group                   │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐           │  │
│  │  │ EC2 (1)  │  │ EC2 (2)  │  │ EC2 (N)  │           │  │
│  │  │Node.js   │  │Node.js   │  │Node.js   │           │  │
│  │  │API       │  │API       │  │API       │           │  │
│  │  └──────────┘  └──────────┘  └──────────┘           │  │
│  └──────────────────┬───────────────────────────────────┘  │
│                     │                                        │
│  ┌──────────────────▼───────────────────────────────────┐  │
│  │               RDS PostgreSQL                          │  │
│  │  ┌──────────────────┐  ┌──────────────────┐         │  │
│  │  │  Master Instance │  │  Read Replica     │         │  │
│  │  │  (Multi-AZ)      │  │  (Optional)       │         │  │
│  │  └──────────────────┘  └──────────────────┘         │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │            ElastiCache for Redis                      │  │
│  │         Session & Caching Layer                       │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                    S3 Buckets                         │  │
│  │  • Images (vehicles, profiles, services)             │  │
│  │  • Documents (invoices, receipts)                    │  │
│  │  • Backups (database backups)                        │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                 CloudWatch                            │  │
│  │         Monitoring & Logging                          │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  Lambda Functions                     │  │
│  │  • Image processing                                   │  │
│  │  • PDF generation                                     │  │
│  │  • Scheduled tasks                                    │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                    SES (Email)                        │  │
│  │         Email Sending Service                         │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Environment Setup

**Development Environment:**
- Single EC2 instance (t3.medium)
- RDS (db.t3.micro)
- Development Firebase project
- Testing Stripe account

**Staging Environment:**
- Auto-scaling group (2-3 instances)
- RDS (db.t3.small with Multi-AZ)
- Staging Firebase project
- Testing Stripe account

**Production Environment:**
- Auto-scaling group (3-10 instances based on load)
- RDS (db.t3.medium/large with Multi-AZ)
- Read replicas for heavy read operations
- Production Firebase project
- Live Stripe account
- CloudFront CDN
- Regular automated backups

---

## 6. Security Architecture

### Security Layers

**1. Network Security**
```
┌─────────────────────────────────────────┐
│         Public Internet                 │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         WAF (Web Application Firewall)  │
│         • DDoS Protection               │
│         • SQL Injection Prevention      │
│         • XSS Protection                │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Load Balancer                   │
│         • SSL/TLS Termination           │
│         • Rate Limiting                 │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Application Servers (Private)   │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Database (Private Subnet)       │
│         • Encrypted at rest             │
│         • Encrypted in transit          │
└─────────────────────────────────────────┘
```

**2. Application Security**

- **Authentication**: JWT-based authentication
- **Authorization**: Role-based access control (RBAC)
- **Password**: Bcrypt hashing (salt rounds: 12)
- **API Keys**: Encrypted and stored securely
- **Data Validation**: All inputs validated
- **Rate Limiting**: API rate limits per user/IP
- **CORS**: Configured for mobile apps only

**3. Data Security**

- **Encryption at Rest**: AES-256
- **Encryption in Transit**: TLS 1.3
- **Database Encryption**: AWS RDS encryption
- **File Storage**: S3 with encryption
- **Sensitive Data**: PII encrypted in database
- **PCI Compliance**: For payment data

**4. Mobile App Security**

- **SSL Pinning**: Certificate pinning
- **Secure Storage**: Flutter Secure Storage
- **Jailbreak Detection**: Root/jailbreak detection
- **Code Obfuscation**: Release builds obfuscated
- **API Keys**: Never hardcoded, environment-based

**5. Compliance & Privacy**

- GDPR compliance
- PCI-DSS compliance (via Stripe)
- Data retention policies
- Right to be forgotten
- Data export functionality

### Security Checklist

```
✓ HTTPS only (no HTTP)
✓ JWT with short expiration (15 min access, 7 days refresh)
✓ Password complexity requirements
✓ 2FA/MFA capability (optional)
✓ Input validation and sanitization
✓ SQL injection prevention (ORM)
✓ XSS prevention
✓ CSRF protection
✓ Rate limiting (100 requests/15 min per user)
✓ Brute force protection
✓ Session management
✓ Secure file uploads (type and size validation)
✓ Error messages don't leak sensitive info
✓ Logging and monitoring
✓ Regular security audits
✓ Dependency vulnerability scanning
✓ Backup and disaster recovery
✓ Incident response plan
```

---

## 7. Integration Architecture

### Third-Party Integrations

**1. Firebase Integration**
```
Firebase Services Used:
├── Firebase Authentication (Social login)
├── Firebase Cloud Messaging (Push notifications)
├── Firebase Cloud Storage (Image backup)
└── Firebase Analytics (User analytics)

Integration Points:
• User registration with Google/Apple
• Push notification delivery
• Analytics tracking
• Crash reporting
```

**2. Stripe Payment Integration**
```
Stripe Services:
├── Payment Intents API
├── Webhooks (payment confirmations)
├── Customer API (save payment methods)
└── Refunds API

Flow:
Mobile App → Create Payment Intent → Backend
Backend → Stripe API → Payment Intent
Mobile App → Stripe SDK → Confirm Payment
Stripe → Webhook → Backend → Update Status
```

**3. Twilio SMS Integration**
```
Twilio Services:
├── SMS API (notifications)
└── Verify API (phone verification)

Use Cases:
• Appointment reminders
• OTP verification
• Service ready notifications
• Promotional messages
```

**4. SendGrid Email Integration**
```
SendGrid Services:
├── Transactional Email API
└── Template Engine

Use Cases:
• Welcome emails
• Appointment confirmations
• Invoice delivery
• Password reset
• Marketing emails
```

**5. Google Maps Integration** (Future)
```
Google Maps APIs:
├── Maps SDK (location display)
├── Places API (address autocomplete)
└── Directions API (navigation)

Use Cases:
• Show business location
• Get directions
• Find nearest branch (multi-location)
```

### Integration Security

```
• API keys stored in environment variables
• Secrets managed via AWS Secrets Manager
• Webhook signatures verified
• HTTPS only for all integrations
• IP whitelisting where possible
• Regular key rotation
```

---

## 8. Deployment Architecture

### CI/CD Pipeline

```
┌─────────────────────────────────────────────────────────────┐
│                     DEVELOPMENT WORKFLOW                     │
└─────────────────────────────────────────────────────────────┘

Developer Commits Code
        ↓
    GitHub Repository
        ↓
    [GitHub Actions Triggered]
        ↓
    ┌───────────────────┐
    │   Build Stage     │
    │  • Lint code      │
    │  • Run tests      │
    │  • Build app      │
    └────────┬──────────┘
             │
    ┌────────▼──────────┐
    │  Security Scan    │
    │  • Dependencies   │
    │  • Code analysis  │
    └────────┬──────────┘
             │
    ┌────────▼──────────┐
    │   Build Docker    │
    │   Image           │
    └────────┬──────────┘
             │
    ┌────────▼──────────┐
    │ Push to ECR       │
    │ (AWS Container    │
    │  Registry)        │
    └────────┬──────────┘
             │
    ┌────────▼──────────┐
    │ Deploy to         │
    │ Environment       │
    │  • Dev (auto)     │
    │  • Staging (auto) │
    │  • Prod (manual)  │
    └───────────────────┘
```

### Deployment Environments

**Development**
```
URL: dev.api.towncar.com
Purpose: Active development
Auto-deploy: Yes (on push to dev branch)
Database: dev_towncar
Monitoring: Basic
```

**Staging**
```
URL: staging.api.towncar.com
Purpose: Testing before production
Auto-deploy: Yes (on push to main branch)
Database: staging_towncar
Monitoring: Full
Data: Production-like test data
```

**Production**
```
URL: api.towncar.com
Purpose: Live environment
Auto-deploy: No (manual approval required)
Database: prod_towncar
Monitoring: Full with alerts
Backups: Automated (daily)
High Availability: Yes (Multi-AZ)
```

### Mobile App Deployment

**iOS Deployment**
```
1. Build app in Xcode
2. Sign with distribution certificate
3. Upload to App Store Connect
4. Submit for review
5. Release to App Store
6. TestFlight for beta testing
```

**Android Deployment**
```
1. Build release APK/AAB
2. Sign with release keystore
3. Upload to Google Play Console
4. Submit for review
5. Release to Google Play
6. Internal/Beta testing tracks
```

### Deployment Checklist

```
Pre-Deployment:
☐ All tests passing
☐ Code review approved
☐ Security scan passed
☐ Database migrations tested
☐ Environment variables configured
☐ Backup taken
☐ Rollback plan ready

Post-Deployment:
☐ Health check passed
☐ Smoke tests passed
☐ Monitoring active
☐ Performance metrics normal
☐ No error spikes
☐ Documentation updated
```

### Monitoring & Observability

**Application Monitoring**
```
Tools:
├── AWS CloudWatch (Infrastructure)
├── Sentry (Error tracking)
├── New Relic/DataDog (APM) [Optional]
└── Firebase Crashlytics (Mobile crashes)

Metrics Tracked:
• API response times
• Error rates
• Database query performance
• Cache hit rates
• User active sessions
• Payment success rates
```

**Alerts Configuration**
```
Critical Alerts (immediate):
• API downtime
• Database connection errors
• Payment processing failures
• High error rates (>5%)

Warning Alerts (within 1 hour):
• High response times (>2s)
• Low disk space (<20%)
• High CPU usage (>80%)
• Memory leaks
```

### Backup Strategy

```
Database Backups:
• Automated daily backups (RDS)
• 7 days retention
• Point-in-time recovery enabled
• Cross-region replication

File Backups:
• S3 versioning enabled
• 30 days retention
• Lifecycle policies for old data

Recovery Testing:
• Monthly recovery drills
• Documented recovery procedures
• RTO: 4 hours
• RPO: 1 hour
```

---

## Summary

This architecture plan provides:

1. **Scalable Infrastructure**: Can handle growth from 100 to 10,000+ users
2. **High Availability**: 99.9% uptime SLA
3. **Security**: Multiple layers of security
4. **Performance**: Fast response times (<200ms API)
5. **Cost-Effective**: Pay only for what you use
6. **Maintainable**: Clean code architecture
7. **Extensible**: Easy to add new features

### Estimated Costs Recap

**Initial Setup**: $500 - $1,000
**Development**: $29,000 - $46,000
**Monthly Infrastructure**: $200 - $500
**Annual Maintenance**: $12,000 - $24,000

---

**Town Car - Built for Scale, Performance, and Growth**
