# Town Car API Reference

**Version:** 1.0
**Base URL:** `https://api.towncar.com/v1`
**Last Updated:** October 30, 2025

Complete reference for the Town Car REST API with 74 endpoints across 10 modules.

---

## Table of Contents

1. [Authentication](#authentication) - 11 endpoints
2. [Users](#users) - 8 endpoints
3. [Vehicles](#vehicles) - 8 endpoints
4. [Services](#services) - 7 endpoints
5. [Appointments](#appointments) - 12 endpoints
6. [Payments](#payments) - 9 endpoints
7. [Notifications](#notifications) - 6 endpoints
8. [Reviews](#reviews) - 6 endpoints
9. [Staff](#staff) - 7 endpoints
10. [Reports](#reports) - 10 endpoints
11. [Common Patterns](#common-patterns)
12. [Error Codes](#error-codes)

---

## Authentication

Secure authentication using JWT tokens with refresh token rotation.

### POST /auth/register

Register a new customer account.

**Public endpoint** - No authentication required

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "SecurePass123!",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+1234567890",
  "date_of_birth": "1990-05-15"
}
```

**Validation:**
- `email`: Valid email format, unique
- `password`: Min 8 characters, 1 uppercase, 1 number
- `first_name`: Required, 2-50 characters
- `last_name`: Required, 2-50 characters
- `phone`: E.164 format
- `date_of_birth`: ISO 8601 date, user must be 18+

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_a1b2c3d4e5f6",
      "email": "john.doe@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "phone": "+1234567890",
      "role": "customer",
      "email_verified": false,
      "created_at": "2025-10-30T10:30:00Z"
    },
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_in": 3600
  }
}
```

**Errors:**
- `400` - Validation error
- `409` - Email already exists

**Example (cURL):**
```bash
curl -X POST https://api.towncar.com/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePass123!",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "+1234567890"
  }'
```

**Example (JavaScript):**
```javascript
const response = await fetch('https://api.towncar.com/v1/auth/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'john.doe@example.com',
    password: 'SecurePass123!',
    first_name: 'John',
    last_name: 'Doe',
    phone: '+1234567890'
  })
});
const data = await response.json();
```

**Example (Dart/Flutter):**
```dart
final response = await http.post(
  Uri.parse('https://api.towncar.com/v1/auth/register'),
  headers: {'Content-Type': 'application/json'},
  body: jsonEncode({
    'email': 'john.doe@example.com',
    'password': 'SecurePass123!',
    'first_name': 'John',
    'last_name': 'Doe',
    'phone': '+1234567890',
  }),
);
```

---

### POST /auth/login

Authenticate user and receive tokens.

**Public endpoint** - No authentication required

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "SecurePass123!"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_a1b2c3d4e5f6",
      "email": "john.doe@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "role": "customer",
      "profile_image": "https://cdn.towncar.com/profiles/usr_a1b2c3d4e5f6.jpg"
    },
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_in": 3600
  }
}
```

**Errors:**
- `401` - Invalid credentials
- `403` - Account locked/suspended
- `400` - Validation error

**Rate Limiting:**
- 5 attempts per minute per IP
- Account locked after 10 failed attempts (15 min)

---

### POST /auth/refresh

Refresh expired access token.

**Public endpoint** - No authentication required

**Request Body:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_in": 3600
  }
}
```

**Token Rotation:**
- New refresh token issued with each refresh
- Old refresh token invalidated
- Increases security

**Errors:**
- `401` - Invalid or expired refresh token
- `403` - Token revoked

---

### POST /auth/logout

Invalidate current session.

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Side Effects:**
- Access token blacklisted
- Refresh token invalidated
- User session ended

---

### POST /auth/verify-email

Verify email address with code.

**Authentication:** Required

**Request Body:**
```json
{
  "code": "123456"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "email_verified": true,
    "verified_at": "2025-10-30T10:35:00Z"
  }
}
```

**Errors:**
- `400` - Invalid or expired code
- `409` - Email already verified

---

### POST /auth/resend-verification

Resend email verification code.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Verification email sent",
  "data": {
    "email": "john.doe@example.com",
    "sent_at": "2025-10-30T10:40:00Z"
  }
}
```

**Rate Limiting:**
- Max 3 requests per hour

---

### POST /auth/forgot-password

Request password reset.

**Public endpoint**

**Request Body:**
```json
{
  "email": "john.doe@example.com"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password reset email sent"
}
```

**Note:** Always returns 200 even if email not found (security)

**Rate Limiting:**
- Max 3 requests per hour per IP

---

### POST /auth/reset-password

Reset password with token.

**Public endpoint**

**Request Body:**
```json
{
  "token": "reset_token_from_email",
  "password": "NewSecurePass123!",
  "password_confirmation": "NewSecurePass123!"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password reset successful"
}
```

**Errors:**
- `400` - Invalid or expired token
- `422` - Password validation failed

---

### POST /auth/change-password

Change password when logged in.

**Authentication:** Required

**Request Body:**
```json
{
  "current_password": "OldPassword123!",
  "new_password": "NewPassword456!",
  "new_password_confirmation": "NewPassword456!"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

**Side Effects:**
- All other sessions invalidated
- New tokens issued
- User notified via email

**Errors:**
- `401` - Current password incorrect
- `422` - New password validation failed

---

### POST /auth/social/google

Authenticate with Google.

**Public endpoint**

**Request Body:**
```json
{
  "id_token": "google_id_token",
  "access_token": "google_access_token"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_a1b2c3d4e5f6",
      "email": "john.doe@gmail.com",
      "first_name": "John",
      "last_name": "Doe",
      "role": "customer",
      "social_provider": "google"
    },
    "access_token": "...",
    "refresh_token": "...",
    "is_new_user": false
  }
}
```

**Note:** Creates account if doesn't exist

---

### POST /auth/social/apple

Authenticate with Apple.

**Public endpoint**

**Request Body:**
```json
{
  "id_token": "apple_id_token",
  "authorization_code": "apple_auth_code",
  "user": {
    "first_name": "John",
    "last_name": "Doe"
  }
}
```

**Response:** Same as Google authentication

---

## Users

User profile and account management.

### GET /users/me

Get current user profile.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "usr_a1b2c3d4e5f6",
    "email": "john.doe@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "+1234567890",
    "date_of_birth": "1990-05-15",
    "profile_image": "https://cdn.towncar.com/profiles/usr_a1b2c3d4e5f6.jpg",
    "role": "customer",
    "email_verified": true,
    "loyalty_tier": "gold",
    "loyalty_points": 2450,
    "member_since": "2024-01-15T00:00:00Z",
    "preferences": {
      "notification_email": true,
      "notification_sms": true,
      "notification_push": true,
      "marketing_emails": false
    },
    "address": {
      "street": "123 Main St",
      "city": "San Francisco",
      "state": "CA",
      "zip_code": "94102",
      "country": "US"
    },
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2025-10-30T10:30:00Z"
  }
}
```

---

### PUT /users/me

Update current user profile.

**Authentication:** Required

**Request Body (all fields optional):**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+1234567890",
  "date_of_birth": "1990-05-15",
  "address": {
    "street": "456 Oak Ave",
    "city": "San Francisco",
    "state": "CA",
    "zip_code": "94103",
    "country": "US"
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "usr_a1b2c3d4e5f6",
    // ... updated user data
  }
}
```

**Errors:**
- `422` - Validation error

---

### PUT /users/me/preferences

Update notification preferences.

**Authentication:** Required

**Request Body:**
```json
{
  "notification_email": true,
  "notification_sms": false,
  "notification_push": true,
  "marketing_emails": false,
  "appointment_reminders": true,
  "service_updates": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "preferences": {
      "notification_email": true,
      "notification_sms": false,
      // ... all preferences
    }
  }
}
```

---

### POST /users/me/profile-image

Upload profile image.

**Authentication:** Required

**Content-Type:** `multipart/form-data`

**Request:**
```
POST /users/me/profile-image
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary

------WebKitFormBoundary
Content-Disposition: form-data; name="image"; filename="profile.jpg"
Content-Type: image/jpeg

<binary image data>
------WebKitFormBoundary--
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "profile_image": "https://cdn.towncar.com/profiles/usr_a1b2c3d4e5f6.jpg",
    "uploaded_at": "2025-10-30T10:45:00Z"
  }
}
```

**Constraints:**
- Max size: 5 MB
- Formats: JPEG, PNG
- Auto-resized to 400x400

---

### DELETE /users/me/profile-image

Remove profile image.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile image removed"
}
```

---

### GET /users/me/loyalty

Get loyalty program details.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "tier": "gold",
    "points": 2450,
    "points_to_next_tier": 550,
    "next_tier": "platinum",
    "tier_benefits": [
      "10% bonus points",
      "Priority booking",
      "Dedicated support",
      "Free tire rotation annually"
    ],
    "points_history": [
      {
        "date": "2025-10-25",
        "description": "Oil change service",
        "points": 75,
        "balance": 2450
      }
    ],
    "rewards_available": [
      {
        "id": "rwd_123",
        "name": "$25 off any service",
        "points_required": 500,
        "valid_until": "2025-12-31"
      }
    ]
  }
}
```

---

### POST /users/me/loyalty/redeem

Redeem loyalty points.

**Authentication:** Required

**Request Body:**
```json
{
  "reward_id": "rwd_123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "reward": {
      "id": "rwd_123",
      "name": "$25 off any service",
      "code": "SAVE25-ABC123"
    },
    "points_redeemed": 500,
    "points_remaining": 1950
  }
}
```

**Errors:**
- `400` - Insufficient points
- `404` - Reward not found
- `409` - Reward already redeemed

---

### DELETE /users/me

Delete user account.

**Authentication:** Required

**Request Body:**
```json
{
  "password": "CurrentPassword123!",
  "reason": "No longer need service",
  "feedback": "Optional feedback text"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Account deletion scheduled",
  "data": {
    "deletion_date": "2025-11-30T00:00:00Z"
  }
}
```

**Notes:**
- 30-day grace period
- Can cancel deletion within 30 days
- All data permanently deleted after 30 days

---

## Vehicles

Vehicle management for customers.

### GET /vehicles/my-vehicles

Get all vehicles for current user.

**Authentication:** Required

**Query Parameters:**
- `page` (int, default: 1)
- `limit` (int, default: 20, max: 100)
- `sort` (string: "created_at", "make", "year")

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "veh_x1y2z3",
      "user_id": "usr_a1b2c3d4e5f6",
      "make": "Toyota",
      "model": "Camry",
      "year": 2020,
      "color": "Blue",
      "license_plate": "ABC123",
      "vin": "1HGBH41JXMN109186",
      "type": "Sedan",
      "mileage": 45000,
      "fuel_type": "Gasoline",
      "transmission": "Automatic",
      "engine_size": "2.5L",
      "notes": "Regular maintenance required",
      "is_default": true,
      "image_url": "https://cdn.towncar.com/vehicles/veh_x1y2z3.jpg",
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2025-10-30T15:20:00Z",
      "last_service_date": "2025-09-15T00:00:00Z",
      "next_service_due": "2025-12-15T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 3,
    "pages": 1
  }
}
```

---

### GET /vehicles/:id

Get single vehicle by ID.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "veh_x1y2z3",
    "user_id": "usr_a1b2c3d4e5f6",
    "make": "Toyota",
    "model": "Camry",
    // ... all vehicle fields
    "service_history_count": 12,
    "total_spent": 2450.75,
    "health_score": 85
  }
}
```

**Errors:**
- `404` - Vehicle not found
- `403` - Not your vehicle

---

### POST /vehicles

Create new vehicle.

**Authentication:** Required

**Request Body:**
```json
{
  "make": "Honda",
  "model": "Accord",
  "year": 2021,
  "color": "Red",
  "license_plate": "XYZ789",
  "vin": "1HGCV1F3XLA012345",
  "type": "Sedan",
  "mileage": 15000,
  "fuel_type": "Gasoline",
  "transmission": "Automatic",
  "engine_size": "2.0L",
  "notes": "New vehicle",
  "is_default": false
}
```

**Required Fields:**
- `make`, `model`, `year`, `license_plate`

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "veh_new123",
    "user_id": "usr_a1b2c3d4e5f6",
    // ... all vehicle data
  }
}
```

**Errors:**
- `422` - Validation error
- `409` - License plate already exists

---

### PUT /vehicles/:id

Update existing vehicle.

**Authentication:** Required

**Request Body (all fields optional):**
```json
{
  "color": "Black",
  "mileage": 50000,
  "notes": "Updated color and mileage",
  "is_default": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "veh_x1y2z3",
    // ... updated vehicle data
  }
}
```

---

### DELETE /vehicles/:id

Delete vehicle.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Vehicle deleted successfully"
}
```

**Errors:**
- `400` - Cannot delete vehicle with active appointments
- `404` - Vehicle not found

---

### PATCH /vehicles/:id/mileage

Update vehicle mileage.

**Authentication:** Required

**Request Body:**
```json
{
  "mileage": 55000
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "veh_x1y2z3",
    "mileage": 55000,
    "updated_at": "2025-10-30T16:00:00Z"
  }
}
```

---

### GET /vehicles/:id/service-history

Get service history for vehicle.

**Authentication:** Required

**Query Parameters:**
- `page` (int, default: 1)
- `limit` (int, default: 20)
- `start_date` (ISO 8601 date)
- `end_date` (ISO 8601 date)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "apt_service123",
      "vehicle_id": "veh_x1y2z3",
      "service_name": "Oil Change",
      "service_category": "Maintenance",
      "date": "2025-09-15T10:00:00Z",
      "status": "completed",
      "mileage_at_service": 44000,
      "cost": 75.00,
      "technician": "Mike Johnson",
      "location": "Downtown Service Center",
      "parts_used": [
        {
          "name": "Synthetic Oil Filter",
          "quantity": 1,
          "part_number": "OF-12345"
        }
      ],
      "notes": "Regular oil change completed. All fluid levels checked.",
      "next_service_recommendation": "Tire rotation recommended at 50,000 miles"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 12,
    "pages": 1
  },
  "summary": {
    "total_services": 12,
    "total_spent": 2450.75,
    "last_service_date": "2025-09-15",
    "average_service_cost": 204.23
  }
}
```

---

### POST /vehicles/:id/image

Upload vehicle image.

**Authentication:** Required

**Content-Type:** `multipart/form-data`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "image_url": "https://cdn.towncar.com/vehicles/veh_x1y2z3.jpg",
    "uploaded_at": "2025-10-30T16:05:00Z"
  }
}
```

**Constraints:**
- Max size: 10 MB
- Formats: JPEG, PNG

---

## Services

Service catalog and management.

### GET /services

Get all services with filtering and search.

**Public endpoint** (some fields require auth)

**Query Parameters:**
- `category` (string) - Filter by category
- `search` (string) - Search query
- `min_price` (decimal)
- `max_price` (decimal)
- `duration_max` (int, minutes)
- `is_active` (boolean, default: true)
- `page` (int, default: 1)
- `limit` (int, default: 20)
- `sort` (string: "name", "price", "popular", "duration")

**Example:**
```
GET /services?category=Maintenance&min_price=50&max_price=200&sort=price
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "svc_oil123",
      "name": "Synthetic Oil Change",
      "slug": "synthetic-oil-change",
      "description": "Full synthetic oil change with premium filter replacement and 50-point inspection",
      "short_description": "Premium synthetic oil service",
      "category": "Maintenance",
      "subcategory": "Oil Change",
      "price": 79.99,
      "price_range": {
        "min": 79.99,
        "max": 99.99
      },
      "duration_minutes": 45,
      "image_url": "https://cdn.towncar.com/services/oil-change.jpg",
      "images": [
        "https://cdn.towncar.com/services/oil-change-1.jpg",
        "https://cdn.towncar.com/services/oil-change-2.jpg"
      ],
      "is_active": true,
      "is_featured": true,
      "popularity_score": 95,
      "rating": 4.8,
      "review_count": 1250,
      "features": [
        "Up to 5 quarts of full synthetic oil",
        "Premium oil filter replacement",
        "50-point vehicle inspection",
        "Tire pressure check",
        "Fluid level top-off"
      ],
      "what_included": [
        "Synthetic oil (5 quarts)",
        "Oil filter",
        "Multi-point inspection",
        "Labor"
      ],
      "what_not_included": [
        "Additional oil (if needed)",
        "Engine flush",
        "Other fluids"
      ],
      "tags": ["quick-service", "popular", "eco-friendly"],
      "requirements": {
        "vehicle_types": ["Sedan", "SUV", "Truck"],
        "excluded_models": []
      },
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2025-10-15T12:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "pages": 3
  }
}
```

---

### GET /services/:id

Get single service details.

**Public endpoint**

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "svc_brake456",
    "name": "Brake Pad Replacement",
    // ... all service fields
    "faqs": [
      {
        "question": "How long does this service take?",
        "answer": "Typically 2 hours for front or rear, 3-4 hours for all four wheels."
      }
    ],
    "related_services": [
      {
        "id": "svc_rotor789",
        "name": "Brake Rotor Resurfacing",
        "price": 129.99
      }
    ],
    "average_cost_savings": "Save 30% vs. dealership pricing"
  }
}
```

**Errors:**
- `404` - Service not found

---

### GET /services/popular

Get popular/trending services.

**Public endpoint**

**Query Parameters:**
- `limit` (int, default: 10, max: 50)
- `period` (string: "week", "month", "all_time")

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "svc_oil123",
      "name": "Oil Change",
      // ... service fields
      "booking_count": 1250,
      "trend": "up",
      "trend_percentage": 15
    }
  ]
}
```

---

### GET /services/categories

Get all service categories.

**Public endpoint**

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "name": "Maintenance",
      "slug": "maintenance",
      "description": "Routine maintenance services",
      "icon": "wrench",
      "service_count": 12,
      "subcategories": [
        "Oil Change",
        "Filter Replacement",
        "Fluid Service"
      ]
    },
    {
      "name": "Repair",
      "slug": "repair",
      "description": "Vehicle repair services",
      "icon": "tools",
      "service_count": 18,
      "subcategories": [
        "Brake Service",
        "Engine Repair",
        "Transmission"
      ]
    }
  ]
}
```

---

### GET /services/search

Search services.

**Public endpoint**

**Query Parameters:**
- `q` (string, required) - Search query
- `limit` (int, default: 20)

**Example:**
```
GET /services/search?q=brake
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "svc_brake456",
      "name": "Brake Pad Replacement",
      // ... service fields
      "match_score": 0.95
    }
  ],
  "suggestions": [
    "brake pads",
    "brake fluid",
    "brake inspection"
  ]
}
```

---

### GET /services/:id/availability

Check service availability.

**Authentication:** Required

**Query Parameters:**
- `vehicle_id` (string, required)
- `location_id` (string, optional)
- `date` (ISO 8601 date, optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "service_id": "svc_oil123",
    "is_available": true,
    "available_dates": [
      {
        "date": "2025-11-01",
        "slots": [
          {
            "time": "09:00",
            "available": true,
            "technician_id": "tech_123"
          },
          {
            "time": "10:00",
            "available": true,
            "technician_id": "tech_456"
          }
        ]
      }
    ],
    "next_available": "2025-11-01T09:00:00Z",
    "estimated_duration": 45,
    "price_estimate": {
      "service": 79.99,
      "tax": 6.40,
      "total": 86.39
    }
  }
}
```

---

### POST /services/:id/quote

Request custom quote.

**Authentication:** Required

**Request Body:**
```json
{
  "vehicle_id": "veh_x1y2z3",
  "details": "Need brake pads for 2020 Toyota Camry",
  "preferred_contact": "email"
}
```

**Response (202 Accepted):**
```json
{
  "success": true,
  "message": "Quote request submitted",
  "data": {
    "quote_id": "qte_abc123",
    "estimated_response_time": "2 hours",
    "status": "pending"
  }
}
```

---

## Appointments

Appointment booking and management.

### GET /appointments/my-appointments

Get all appointments for current user.

**Authentication:** Required

**Query Parameters:**
- `status` (string: "scheduled", "confirmed", "in_progress", "completed", "cancelled")
- `start_date` (ISO 8601 date)
- `end_date` (ISO 8601 date)
- `vehicle_id` (string)
- `page` (int, default: 1)
- `limit` (int, default: 20)
- `sort` (string: "date_asc", "date_desc", "created_at")

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "apt_booking123",
      "user_id": "usr_a1b2c3d4e5f6",
      "vehicle": {
        "id": "veh_x1y2z3",
        "make": "Toyota",
        "model": "Camry",
        "year": 2020,
        "color": "Blue",
        "license_plate": "ABC123"
      },
      "service": {
        "id": "svc_oil123",
        "name": "Synthetic Oil Change",
        "category": "Maintenance",
        "duration_minutes": 45
      },
      "location": {
        "id": "loc_downtown",
        "name": "Downtown Service Center",
        "address": "123 Main St, San Francisco, CA 94102",
        "phone": "+14155551234"
      },
      "scheduled_date": "2025-11-05",
      "scheduled_time": "10:00",
      "scheduled_datetime": "2025-11-05T10:00:00Z",
      "status": "confirmed",
      "status_history": [
        {
          "status": "scheduled",
          "timestamp": "2025-10-30T10:00:00Z",
          "note": "Appointment created"
        },
        {
          "status": "confirmed",
          "timestamp": "2025-10-30T10:30:00Z",
          "note": "Confirmed by staff"
        }
      ],
      "technician": {
        "id": "tech_mike123",
        "name": "Mike Johnson",
        "rating": 4.9,
        "specializations": ["Oil Change", "Brake Service"]
      },
      "pricing": {
        "service_cost": 79.99,
        "parts_cost": 0.00,
        "tax": 6.40,
        "discount": 0.00,
        "total": 86.39
      },
      "payment_status": "pending",
      "customer_notes": "Please check tire pressure",
      "admin_notes": "",
      "check_in_time": null,
      "start_time": null,
      "completion_time": null,
      "estimated_completion": "2025-11-05T10:45:00Z",
      "can_cancel": true,
      "can_reschedule": true,
      "cancellation_deadline": "2025-11-05T04:00:00Z",
      "created_at": "2025-10-30T10:00:00Z",
      "updated_at": "2025-10-30T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 15,
    "pages": 1
  },
  "summary": {
    "upcoming": 3,
    "in_progress": 0,
    "completed": 12,
    "cancelled": 0
  }
}
```

---

### GET /appointments/:id

Get appointment details.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "apt_booking123",
    // ... all appointment fields
    "inspection_report": {
      "id": "insp_report123",
      "overall_score": 85,
      "findings": [
        {
          "category": "Brakes",
          "status": "good",
          "note": "Brake pads at 60% life remaining",
          "images": [
            "https://cdn.towncar.com/inspections/brake-front-left.jpg"
          ]
        }
      ],
      "recommendations": [
        {
          "service": "Tire Rotation",
          "priority": "medium",
          "estimated_cost": 49.99,
          "due_mileage": 50000
        }
      ]
    },
    "photos": [
      {
        "id": "photo_123",
        "url": "https://cdn.towncar.com/appointments/apt_booking123/photo1.jpg",
        "caption": "Vehicle at check-in",
        "taken_at": "2025-11-05T10:00:00Z",
        "taken_by": "tech_mike123"
      }
    ]
  }
}
```

**Errors:**
- `404` - Appointment not found
- `403` - Not your appointment

---

### POST /appointments

Create new appointment.

**Authentication:** Required

**Request Body:**
```json
{
  "vehicle_id": "veh_x1y2z3",
  "service_id": "svc_oil123",
  "location_id": "loc_downtown",
  "preferred_date": "2025-11-05",
  "preferred_time": "10:00",
  "customer_notes": "Please check tire pressure",
  "contact_phone": "+1234567890",
  "reminder_preferences": {
    "sms": true,
    "email": true,
    "push": true
  }
}
```

**Required Fields:**
- `vehicle_id`, `service_id`, `preferred_date`, `preferred_time`

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "apt_new456",
    "confirmation_number": "TC-20251105-001",
    // ... all appointment data
  },
  "message": "Appointment created successfully. Confirmation sent to your email."
}
```

**Errors:**
- `422` - Validation error
- `409` - Time slot no longer available
- `400` - Service not available for this vehicle

---

### PUT /appointments/:id

Update appointment.

**Authentication:** Required

**Request Body (all fields optional):**
```json
{
  "preferred_date": "2025-11-06",
  "preferred_time": "14:00",
  "customer_notes": "Updated notes"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "apt_booking123",
    // ... updated appointment data
  }
}
```

**Errors:**
- `400` - Cannot update appointment within 6 hours of scheduled time
- `409` - New time slot not available

---

### PATCH /appointments/:id/cancel

Cancel appointment.

**Authentication:** Required

**Request Body:**
```json
{
  "reason": "Schedule conflict",
  "feedback": "Optional feedback"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "apt_booking123",
    "status": "cancelled",
    "cancellation_fee": 0.00,
    "refund_amount": 86.39,
    "refund_status": "processing"
  },
  "message": "Appointment cancelled. Refund will be processed in 5-7 business days."
}
```

**Cancellation Fees:**
- 6+ hours before: No fee
- 2-6 hours before: $25
- Less than 2 hours: $50
- No-show: Full charge

---

### PATCH /appointments/:id/reschedule

Reschedule appointment.

**Authentication:** Required

**Request Body:**
```json
{
  "new_date": "2025-11-07",
  "new_time": "09:00",
  "reason": "Schedule conflict"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "apt_booking123",
    "scheduled_date": "2025-11-07",
    "scheduled_time": "09:00",
    "rescheduled_count": 1
  },
  "message": "Appointment rescheduled successfully. Confirmation sent."
}
```

**Limits:**
- Max 3 reschedules per appointment
- Must reschedule 6+ hours in advance

---

### POST /appointments/:id/check-in

Check in for appointment.

**Authentication:** Required

**Request Body:**
```json
{
  "arrival_time": "2025-11-05T09:55:00Z",
  "current_mileage": 45500,
  "additional_concerns": "Hearing squeaking noise from brakes"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "apt_booking123",
    "status": "checked_in",
    "check_in_time": "2025-11-05T09:55:00Z",
    "queue_position": 2,
    "estimated_start": "2025-11-05T10:15:00Z"
  },
  "message": "Checked in successfully. You are #2 in queue."
}
```

---

### GET /appointments/:id/status

Get real-time appointment status.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "apt_booking123",
    "status": "in_progress",
    "progress_percentage": 65,
    "current_step": "Service in progress",
    "steps_completed": [
      {
        "step": "Checked in",
        "completed_at": "2025-11-05T09:55:00Z"
      },
      {
        "step": "Inspection started",
        "completed_at": "2025-11-05T10:00:00Z"
      },
      {
        "step": "Service started",
        "completed_at": "2025-11-05T10:15:00Z"
      }
    ],
    "estimated_completion": "2025-11-05T10:45:00Z",
    "technician_notes": "Service proceeding as planned",
    "live_updates_enabled": true
  }
}
```

---

### POST /appointments/:id/rate

Rate completed appointment.

**Authentication:** Required

**Request Body:**
```json
{
  "rating": 5,
  "review": "Excellent service! Very professional and quick.",
  "technician_rating": 5,
  "would_recommend": true,
  "tags": ["professional", "quick", "friendly"]
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "review_id": "rev_abc123",
    "rating": 5,
    "loyalty_points_earned": 50
  },
  "message": "Thank you for your review! You earned 50 loyalty points."
}
```

---

### GET /appointments/available-slots

Get available time slots.

**Authentication:** Optional (better results when authenticated)

**Query Parameters:**
- `service_id` (string, required)
- `location_id` (string, required)
- `date` (ISO 8601 date, required)
- `vehicle_id` (string, optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "date": "2025-11-05",
    "slots": [
      {
        "time": "09:00",
        "available": true,
        "technician": {
          "id": "tech_mike123",
          "name": "Mike Johnson",
          "rating": 4.9
        },
        "price_estimate": 86.39
      },
      {
        "time": "10:00",
        "available": true,
        "technician": {
          "id": "tech_sarah456",
          "name": "Sarah Williams",
          "rating": 4.8
        },
        "price_estimate": 86.39
      },
      {
        "time": "11:00",
        "available": false,
        "reason": "Fully booked"
      }
    ],
    "next_available_date": "2025-11-05",
    "capacity_percentage": 75
  }
}
```

---

### POST /appointments/:id/additional-services

Request additional services during appointment.

**Authentication:** Required

**Request Body:**
```json
{
  "services": [
    {
      "service_id": "svc_tire_rotation",
      "notes": "Customer requested tire rotation"
    }
  ],
  "approval_method": "in_person"
}
```

**Response (202 Accepted):**
```json
{
  "success": true,
  "data": {
    "request_id": "addl_req_123",
    "status": "pending_approval",
    "estimated_additional_cost": 49.99,
    "estimated_additional_time": 30
  },
  "message": "Additional service request sent to technician for review."
}
```

---

### GET /appointments/:id/invoice

Get appointment invoice.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "invoice_id": "inv_abc123",
    "appointment_id": "apt_booking123",
    "invoice_number": "TC-INV-20251105-001",
    "date": "2025-11-05",
    "customer": {
      "name": "John Doe",
      "email": "john.doe@example.com",
      "phone": "+1234567890"
    },
    "vehicle": {
      "make": "Toyota",
      "model": "Camry",
      "year": 2020,
      "license_plate": "ABC123"
    },
    "line_items": [
      {
        "type": "service",
        "description": "Synthetic Oil Change",
        "quantity": 1,
        "unit_price": 79.99,
        "total": 79.99
      },
      {
        "type": "part",
        "description": "Synthetic Oil Filter",
        "part_number": "OF-12345",
        "quantity": 1,
        "unit_price": 15.99,
        "total": 15.99
      }
    ],
    "subtotal": 95.98,
    "tax": 7.68,
    "discount": 0.00,
    "loyalty_points_used": 0,
    "loyalty_points_discount": 0.00,
    "total": 103.66,
    "payment_method": "Credit Card ending in 1234",
    "payment_status": "paid",
    "paid_at": "2025-11-05T11:00:00Z",
    "pdf_url": "https://cdn.towncar.com/invoices/inv_abc123.pdf",
    "created_at": "2025-11-05T10:45:00Z"
  }
}
```

---

## Payments

Payment processing and history.

### GET /payments/methods

Get saved payment methods.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "pm_visa1234",
      "type": "card",
      "card": {
        "brand": "visa",
        "last4": "1234",
        "exp_month": 12,
        "exp_year": 2026,
        "cardholder_name": "John Doe"
      },
      "billing_address": {
        "street": "123 Main St",
        "city": "San Francisco",
        "state": "CA",
        "zip_code": "94102",
        "country": "US"
      },
      "is_default": true,
      "created_at": "2024-05-15T10:00:00Z"
    },
    {
      "id": "pm_amex5678",
      "type": "card",
      "card": {
        "brand": "amex",
        "last4": "5678",
        "exp_month": 6,
        "exp_year": 2027,
        "cardholder_name": "John Doe"
      },
      "is_default": false,
      "created_at": "2024-08-20T14:30:00Z"
    }
  ]
}
```

---

### POST /payments/methods

Add new payment method.

**Authentication:** Required

**Request Body:**
```json
{
  "type": "card",
  "token": "stripe_token_from_client",
  "billing_address": {
    "street": "123 Main St",
    "city": "San Francisco",
    "state": "CA",
    "zip_code": "94102",
    "country": "US"
  },
  "set_as_default": false
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "pm_new_abc123",
    "type": "card",
    "card": {
      "brand": "visa",
      "last4": "4242",
      "exp_month": 12,
      "exp_year": 2026
    },
    "is_default": false
  }
}
```

**Errors:**
- `422` - Invalid card details
- `409` - Card already exists

---

### PUT /payments/methods/:id

Update payment method.

**Authentication:** Required

**Request Body:**
```json
{
  "billing_address": {
    "street": "456 Oak Ave",
    "city": "San Francisco",
    "state": "CA",
    "zip_code": "94103",
    "country": "US"
  },
  "set_as_default": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "pm_visa1234",
    // ... updated payment method
  }
}
```

---

### DELETE /payments/methods/:id

Remove payment method.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Payment method removed successfully"
}
```

**Errors:**
- `400` - Cannot delete default payment method with active subscriptions
- `404` - Payment method not found

---

### POST /payments/intents

Create payment intent for appointment.

**Authentication:** Required

**Request Body:**
```json
{
  "appointment_id": "apt_booking123",
  "payment_method_id": "pm_visa1234",
  "save_payment_method": true,
  "use_loyalty_points": 500
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "payment_intent_id": "pi_abc123",
    "client_secret": "pi_abc123_secret_xyz",
    "amount": 8639,
    "currency": "usd",
    "status": "requires_confirmation",
    "payment_method": "pm_visa1234"
  }
}
```

---

### POST /payments/:id/confirm

Confirm payment.

**Authentication:** Required

**Request Body:**
```json
{
  "payment_intent_id": "pi_abc123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "payment_id": "pay_confirmed123",
    "status": "succeeded",
    "amount": 8639,
    "receipt_url": "https://cdn.towncar.com/receipts/pay_confirmed123.pdf",
    "loyalty_points_earned": 86
  },
  "message": "Payment successful! You earned 86 loyalty points."
}
```

---

### GET /payments/history

Get payment history.

**Authentication:** Required

**Query Parameters:**
- `start_date` (ISO 8601 date)
- `end_date` (ISO 8601 date)
- `page` (int, default: 1)
- `limit` (int, default: 20)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "pay_123",
      "appointment_id": "apt_booking123",
      "amount": 8639,
      "currency": "usd",
      "status": "succeeded",
      "payment_method": {
        "type": "card",
        "brand": "visa",
        "last4": "1234"
      },
      "description": "Synthetic Oil Change - Toyota Camry",
      "receipt_url": "https://cdn.towncar.com/receipts/pay_123.pdf",
      "refund_status": null,
      "created_at": "2025-11-05T11:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 25,
    "pages": 2
  },
  "summary": {
    "total_paid": 254750,
    "total_refunded": 0,
    "transaction_count": 25
  }
}
```

---

### POST /payments/:id/refund

Request refund.

**Authentication:** Required (Admin only)

**Request Body:**
```json
{
  "amount": 8639,
  "reason": "Service not performed",
  "notes": "Customer cancelled within policy"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "refund_id": "ref_abc123",
    "payment_id": "pay_123",
    "amount": 8639,
    "status": "processing",
    "estimated_arrival": "2025-11-12"
  },
  "message": "Refund initiated. Funds will be returned in 5-7 business days."
}
```

---

### GET /payments/:id/receipt

Download receipt.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "receipt_url": "https://cdn.towncar.com/receipts/pay_123.pdf",
    "receipt_number": "TC-REC-20251105-001",
    "download_expires_at": "2025-11-05T23:59:59Z"
  }
}
```

---

## Notifications

Push notifications and preferences.

### GET /notifications

Get user notifications.

**Authentication:** Required

**Query Parameters:**
- `unread` (boolean) - Filter unread only
- `type` (string) - Filter by notification type
- `page` (int, default: 1)
- `limit` (int, default: 20)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "notif_123",
      "type": "appointment_reminder",
      "title": "Appointment Reminder",
      "message": "Your appointment is tomorrow at 10:00 AM",
      "data": {
        "appointment_id": "apt_booking123",
        "action": "view_appointment"
      },
      "is_read": false,
      "created_at": "2025-11-04T10:00:00Z"
    },
    {
      "id": "notif_456",
      "type": "promotion",
      "title": "Special Offer!",
      "message": "Get 20% off your next oil change",
      "data": {
        "promo_code": "SAVE20",
        "expires_at": "2025-11-30"
      },
      "is_read": true,
      "created_at": "2025-11-01T09:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "pages": 3
  },
  "unread_count": 5
}
```

---

### PATCH /notifications/:id/read

Mark notification as read.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "notif_123",
    "is_read": true,
    "read_at": "2025-11-05T10:00:00Z"
  }
}
```

---

### PATCH /notifications/read-all

Mark all notifications as read.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "message": "All notifications marked as read",
  "data": {
    "marked_count": 5
  }
}
```

---

### DELETE /notifications/:id

Delete notification.

**Authentication:** Required

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Notification deleted"
}
```

---

### POST /notifications/register-device

Register device for push notifications.

**Authentication:** Required

**Request Body:**
```json
{
  "device_token": "firebase_or_apns_token",
  "platform": "ios",
  "app_version": "1.0.0",
  "os_version": "17.0"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "device_id": "dev_abc123",
    "registered_at": "2025-11-05T10:00:00Z"
  }
}
```

---

### DELETE /notifications/unregister-device

Unregister device from push notifications.

**Authentication:** Required

**Request Body:**
```json
{
  "device_token": "firebase_or_apns_token"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Device unregistered successfully"
}
```

---

## Reviews

Service and technician reviews.

### GET /reviews

Get reviews (public).

**Public endpoint**

**Query Parameters:**
- `service_id` (string) - Filter by service
- `technician_id` (string) - Filter by technician
- `min_rating` (int, 1-5)
- `page` (int, default: 1)
- `limit` (int, default: 20)
- `sort` (string: "recent", "rating_high", "rating_low")

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "rev_abc123",
      "appointment_id": "apt_booking123",
      "user": {
        "name": "John D.",
        "initials": "JD",
        "verified_customer": true
      },
      "service": {
        "id": "svc_oil123",
        "name": "Synthetic Oil Change"
      },
      "technician": {
        "id": "tech_mike123",
        "name": "Mike Johnson"
      },
      "rating": 5,
      "technician_rating": 5,
      "review": "Excellent service! Very professional and quick.",
      "would_recommend": true,
      "helpful_count": 12,
      "tags": ["professional", "quick", "friendly"],
      "response": {
        "text": "Thank you for your feedback!",
        "responder": "Town Car Team",
        "responded_at": "2025-11-06T09:00:00Z"
      },
      "created_at": "2025-11-05T12:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8
  },
  "summary": {
    "average_rating": 4.8,
    "total_reviews": 150,
    "rating_distribution": {
      "5": 120,
      "4": 25,
      "3": 3,
      "2": 1,
      "1": 1
    }
  }
}
```

---

### GET /reviews/:id

Get single review.

**Public endpoint**

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "rev_abc123",
    // ... full review details
    "photos": [
      {
        "url": "https://cdn.towncar.com/reviews/rev_abc123/photo1.jpg",
        "thumbnail_url": "https://cdn.towncar.com/reviews/rev_abc123/photo1_thumb.jpg"
      }
    ]
  }
}
```

---

### POST /reviews

Create review.

**Authentication:** Required

**Request Body:**
```json
{
  "appointment_id": "apt_booking123",
  "rating": 5,
  "technician_rating": 5,
  "review": "Excellent service! Very professional and quick.",
  "would_recommend": true,
  "tags": ["professional", "quick", "friendly"]
}
```

**Validation:**
- Can only review completed appointments
- One review per appointment
- Rating 1-5 required

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "rev_new123",
    "loyalty_points_earned": 50
  },
  "message": "Thank you for your review! You earned 50 loyalty points."
}
```

---

### PUT /reviews/:id

Update review.

**Authentication:** Required (must be review author)

**Request Body:**
```json
{
  "rating": 4,
  "review": "Updated review text"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "rev_abc123",
    // ... updated review
  }
}
```

**Note:** Can only edit within 48 hours of posting

---

### POST /reviews/:id/helpful

Mark review as helpful.

**Authentication:** Optional

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "review_id": "rev_abc123",
    "helpful_count": 13
  }
}
```

---

### DELETE /reviews/:id

Delete review.

**Authentication:** Required (must be review author or admin)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Review deleted successfully"
}
```

---

## Staff

Staff management (Admin only).

### GET /staff

Get all staff members.

**Authentication:** Required (Admin/Manager)

**Query Parameters:**
- `role` (string) - Filter by role
- `location_id` (string) - Filter by location
- `status` (string: "active", "inactive")
- `page` (int, default: 1)
- `limit` (int, default: 20)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "staff_mike123",
      "user_id": "usr_mike456",
      "employee_id": "EMP-001",
      "first_name": "Mike",
      "last_name": "Johnson",
      "email": "mike.johnson@towncar.com",
      "phone": "+1234567890",
      "role": "technician",
      "specializations": ["Oil Change", "Brake Service", "Tire Service"],
      "certifications": [
        {
          "name": "ASE Master Technician",
          "number": "A123456",
          "issued_date": "2020-05-15",
          "expiry_date": "2025-05-15"
        }
      ],
      "location": {
        "id": "loc_downtown",
        "name": "Downtown Service Center"
      },
      "rating": 4.9,
      "review_count": 245,
      "status": "active",
      "hire_date": "2020-01-15",
      "profile_image": "https://cdn.towncar.com/staff/staff_mike123.jpg",
      "created_at": "2020-01-15T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 15,
    "pages": 1
  }
}
```

---

### GET /staff/:id

Get staff member details.

**Authentication:** Required (Admin/Manager)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "staff_mike123",
    // ... all staff fields
    "schedule": {
      "monday": {"start": "08:00", "end": "17:00"},
      "tuesday": {"start": "08:00", "end": "17:00"},
      "wednesday": {"start": "08:00", "end": "17:00"},
      "thursday": {"start": "08:00", "end": "17:00"},
      "friday": {"start": "08:00", "end": "17:00"},
      "saturday": {"start": "09:00", "end": "14:00"},
      "sunday": null
    },
    "performance": {
      "appointments_completed_month": 45,
      "average_service_time": 42,
      "customer_satisfaction": 4.9,
      "revenue_generated_month": 12450.00
    }
  }
}
```

---

### POST /staff

Create staff member.

**Authentication:** Required (Admin)

**Request Body:**
```json
{
  "email": "new.technician@towncar.com",
  "first_name": "Sarah",
  "last_name": "Williams",
  "phone": "+1234567890",
  "role": "technician",
  "employee_id": "EMP-002",
  "location_id": "loc_downtown",
  "hire_date": "2025-11-01",
  "specializations": ["Oil Change", "Tire Service"],
  "schedule": {
    "monday": {"start": "09:00", "end": "18:00"},
    "tuesday": {"start": "09:00", "end": "18:00"},
    "wednesday": {"start": "09:00", "end": "18:00"},
    "thursday": {"start": "09:00", "end": "18:00"},
    "friday": {"start": "09:00", "end": "18:00"}
  }
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "staff_sarah789",
    // ... staff member data
    "invitation_sent": true
  },
  "message": "Staff member created. Invitation email sent."
}
```

---

### PUT /staff/:id

Update staff member.

**Authentication:** Required (Admin/Manager)

**Request Body (all fields optional):**
```json
{
  "role": "senior_technician",
  "specializations": ["Oil Change", "Brake Service", "Tire Service"],
  "location_id": "loc_westside",
  "status": "active"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "staff_mike123",
    // ... updated staff data
  }
}
```

---

### DELETE /staff/:id

Deactivate staff member.

**Authentication:** Required (Admin)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Staff member deactivated",
  "data": {
    "id": "staff_mike123",
    "status": "inactive",
    "deactivated_at": "2025-11-05T10:00:00Z"
  }
}
```

**Note:** Does not delete, only deactivates

---

### GET /staff/:id/schedule

Get staff schedule.

**Authentication:** Required (Admin/Manager)

**Query Parameters:**
- `start_date` (ISO 8601 date)
- `end_date` (ISO 8601 date)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "staff_id": "staff_mike123",
    "schedule": [
      {
        "date": "2025-11-05",
        "shift_start": "08:00",
        "shift_end": "17:00",
        "appointments": [
          {
            "id": "apt_123",
            "time": "10:00",
            "service": "Oil Change",
            "duration": 45,
            "status": "scheduled"
          }
        ],
        "breaks": [
          {"start": "12:00", "end": "12:30", "type": "lunch"}
        ],
        "total_bookings": 8,
        "capacity_used": 85
      }
    ]
  }
}
```

---

### GET /staff/:id/performance

Get staff performance metrics.

**Authentication:** Required (Admin/Manager)

**Query Parameters:**
- `period` (string: "week", "month", "quarter", "year")

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "staff_id": "staff_mike123",
    "period": "month",
    "start_date": "2025-10-01",
    "end_date": "2025-10-31",
    "metrics": {
      "appointments_completed": 45,
      "appointments_cancelled": 2,
      "completion_rate": 95.7,
      "average_service_time": 42,
      "customer_rating": 4.9,
      "review_count": 38,
      "revenue_generated": 12450.00,
      "upsells": 15,
      "upsell_rate": 33.3,
      "punctuality_score": 98,
      "efficiency_score": 92
    },
    "comparison": {
      "vs_previous_period": {
        "appointments": "+12%",
        "revenue": "+8%",
        "rating": "+0.1"
      },
      "vs_team_average": {
        "appointments": "+15%",
        "rating": "+0.3"
      }
    }
  }
}
```

---

## Reports

Analytics and reporting (Admin only).

### GET /reports/dashboard

Get dashboard summary.

**Authentication:** Required (Admin/Manager)

**Query Parameters:**
- `period` (string: "today", "week", "month", "quarter", "year")
- `location_id` (string, optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "period": "month",
    "start_date": "2025-10-01",
    "end_date": "2025-10-31",
    "revenue": {
      "total": 125000.00,
      "growth": 12.5,
      "average_transaction": 275.50,
      "projected_month_end": 130000.00
    },
    "appointments": {
      "total": 454,
      "completed": 420,
      "cancelled": 24,
      "no_shows": 10,
      "completion_rate": 92.5
    },
    "customers": {
      "total_active": 1250,
      "new_customers": 85,
      "returning_customers": 365,
      "retention_rate": 81.2
    },
    "services": {
      "most_popular": [
        {"name": "Oil Change", "count": 125, "revenue": 9375.00},
        {"name": "Tire Rotation", "count": 98, "revenue": 4900.00}
      ]
    },
    "staff": {
      "total_active": 15,
      "average_rating": 4.8,
      "utilization": 85
    }
  }
}
```

---

### GET /reports/revenue

Get detailed revenue report.

**Authentication:** Required (Admin/Manager)

**Query Parameters:**
- `start_date` (ISO 8601 date, required)
- `end_date` (ISO 8601 date, required)
- `group_by` (string: "day", "week", "month")
- `location_id` (string, optional)
- `service_category` (string, optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_revenue": 125000.00,
      "total_transactions": 454,
      "average_transaction": 275.50,
      "refunds": 1250.00,
      "net_revenue": 123750.00
    },
    "breakdown": [
      {
        "date": "2025-10-01",
        "revenue": 4250.00,
        "transactions": 15,
        "average": 283.33
      }
    ],
    "by_category": [
      {
        "category": "Maintenance",
        "revenue": 45000.00,
        "percentage": 36.0
      },
      {
        "category": "Repair",
        "revenue": 50000.00,
        "percentage": 40.0
      }
    ],
    "by_payment_method": [
      {
        "method": "Credit Card",
        "revenue": 100000.00,
        "percentage": 80.0
      },
      {
        "method": "Cash",
        "revenue": 25000.00,
        "percentage": 20.0
      }
    ]
  }
}
```

---

### GET /reports/appointments

Get appointments report.

**Authentication:** Required (Admin/Manager)

**Query Parameters:**
- `start_date` (ISO 8601 date, required)
- `end_date` (ISO 8601 date, required)
- `location_id` (string, optional)
- `status` (string, optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total": 454,
      "completed": 420,
      "cancelled": 24,
      "no_shows": 10,
      "completion_rate": 92.5,
      "cancellation_rate": 5.3,
      "no_show_rate": 2.2
    },
    "by_service": [
      {
        "service": "Oil Change",
        "count": 125,
        "completed": 120,
        "completion_rate": 96.0
      }
    ],
    "by_time_slot": [
      {
        "hour": "09:00",
        "appointments": 45,
        "utilization": 75
      }
    ],
    "trends": {
      "busiest_day": "Saturday",
      "busiest_hour": "10:00",
      "average_appointments_per_day": 15.1
    }
  }
}
```

---

### GET /reports/customers

Get customer analytics report.

**Authentication:** Required (Admin/Manager)

**Query Parameters:**
- `start_date` (ISO 8601 date)
- `end_date` (ISO 8601 date)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_customers": 1250,
      "new_customers": 85,
      "returning_customers": 365,
      "retention_rate": 81.2,
      "churn_rate": 18.8
    },
    "acquisition": {
      "by_source": [
        {"source": "Organic Search", "count": 35, "percentage": 41.2},
        {"source": "Referral", "count": 25, "percentage": 29.4},
        {"source": "Social Media", "count": 15, "percentage": 17.6},
        {"source": "Advertising", "count": 10, "percentage": 11.8}
      ]
    },
    "lifetime_value": {
      "average": 2450.75,
      "median": 1800.00,
      "top_10_percent": 8500.00
    },
    "loyalty_tiers": {
      "bronze": 650,
      "silver": 400,
      "gold": 150,
      "platinum": 50
    },
    "engagement": {
      "average_visits_per_customer": 8.5,
      "average_time_between_visits": 45
    }
  }
}
```

---

### GET /reports/services

Get service performance report.

**Authentication:** Required (Admin/Manager)

**Query Parameters:**
- `start_date` (ISO 8601 date)
- `end_date` (ISO 8601 date)
- `category` (string, optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "top_services": [
      {
        "service_id": "svc_oil123",
        "name": "Oil Change",
        "bookings": 125,
        "revenue": 9375.00,
        "average_rating": 4.9,
        "completion_rate": 98.4,
        "average_duration": 42
      }
    ],
    "category_performance": [
      {
        "category": "Maintenance",
        "bookings": 245,
        "revenue": 45000.00,
        "percentage_of_total": 36.0
      }
    ],
    "pricing_analysis": {
      "most_profitable": [
        {
          "service": "Brake Pad Replacement",
          "profit_margin": 65.5,
          "revenue": 25000.00
        }
      ]
    }
  }
}
```

---

### GET /reports/staff

Get staff performance report.

**Authentication:** Required (Admin/Manager)

**Query Parameters:**
- `start_date` (ISO 8601 date)
- `end_date` (ISO 8601 date)
- `location_id` (string, optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_staff": 15,
      "average_rating": 4.8,
      "average_utilization": 85,
      "total_revenue_generated": 125000.00
    },
    "top_performers": [
      {
        "staff_id": "staff_mike123",
        "name": "Mike Johnson",
        "appointments": 45,
        "revenue": 12450.00,
        "rating": 4.9,
        "efficiency": 95
      }
    ],
    "utilization": {
      "optimal": 10,
      "underutilized": 3,
      "overutilized": 2
    }
  }
}
```

---

### GET /reports/inventory

Get inventory report.

**Authentication:** Required (Admin/Manager)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_items": 450,
      "total_value": 45000.00,
      "low_stock_items": 12,
      "out_of_stock_items": 3
    },
    "top_moving": [
      {
        "item_id": "inv_oil_filter_123",
        "name": "Synthetic Oil Filter",
        "units_used": 125,
        "revenue_contribution": 1875.00
      }
    ],
    "alerts": [
      {
        "item": "Brake Pads - Front",
        "current_quantity": 5,
        "reorder_point": 10,
        "status": "low_stock"
      }
    ],
    "turnover": {
      "average_days": 15,
      "fast_moving": ["Oil filters", "Wiper blades"],
      "slow_moving": ["Specialty fluids", "Rare parts"]
    }
  }
}
```

---

### GET /reports/marketing

Get marketing performance report.

**Authentication:** Required (Admin/Manager)

**Query Parameters:**
- `start_date` (ISO 8601 date)
- `end_date` (ISO 8601 date)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "campaigns": [
      {
        "name": "October Oil Change Special",
        "impressions": 15000,
        "clicks": 450,
        "conversions": 85,
        "conversion_rate": 18.9,
        "revenue": 6375.00,
        "roi": 425
      }
    ],
    "channels": [
      {
        "channel": "Email",
        "sent": 5000,
        "opened": 1250,
        "clicked": 375,
        "conversions": 45
      },
      {
        "channel": "Social Media",
        "impressions": 25000,
        "engagement": 1250,
        "conversions": 30
      }
    ],
    "referral_program": {
      "total_referrals": 125,
      "successful_conversions": 85,
      "conversion_rate": 68.0,
      "revenue": 12750.00
    }
  }
}
```

---

### POST /reports/export

Export report.

**Authentication:** Required (Admin/Manager)

**Request Body:**
```json
{
  "report_type": "revenue",
  "format": "pdf",
  "start_date": "2025-10-01",
  "end_date": "2025-10-31",
  "filters": {
    "location_id": "loc_downtown",
    "service_category": "Maintenance"
  },
  "email_to": "manager@towncar.com"
}
```

**Response (202 Accepted):**
```json
{
  "success": true,
  "message": "Report generation started",
  "data": {
    "job_id": "job_export_abc123",
    "estimated_completion": "2025-11-05T10:15:00Z"
  }
}
```

---

### GET /reports/export/:job_id

Get export status.

**Authentication:** Required (Admin/Manager)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "job_id": "job_export_abc123",
    "status": "completed",
    "download_url": "https://cdn.towncar.com/reports/revenue_2025-10.pdf",
    "expires_at": "2025-11-06T10:00:00Z",
    "created_at": "2025-11-05T10:00:00Z",
    "completed_at": "2025-11-05T10:02:30Z"
  }
}
```

---

## Common Patterns

### Authentication Flow

1. **Initial Login:**
```
POST /auth/login
→ Returns access_token + refresh_token
→ Store both tokens securely
```

2. **Authenticated Requests:**
```
GET /vehicles/my-vehicles
Headers: Authorization: Bearer <access_token>
```

3. **Token Expired (401 response):**
```
POST /auth/refresh
Body: { "refresh_token": "<refresh_token>" }
→ Returns new access_token + refresh_token
→ Retry original request with new token
```

4. **Logout:**
```
POST /auth/logout
Headers: Authorization: Bearer <access_token>
Body: { "refresh_token": "<refresh_token>" }
→ Tokens invalidated
```

---

### Pagination

All list endpoints support pagination:

**Request:**
```
GET /vehicles/my-vehicles?page=2&limit=10
```

**Response includes:**
```json
{
  "data": [...],
  "pagination": {
    "page": 2,
    "limit": 10,
    "total": 45,
    "pages": 5,
    "has_next": true,
    "has_prev": true
  }
}
```

---

### Filtering & Searching

**Query Parameters:**
- `search` or `q`: Text search
- `category`: Filter by category
- `status`: Filter by status
- `start_date` / `end_date`: Date range
- `min_price` / `max_price`: Price range
- `sort`: Sort field and direction

**Example:**
```
GET /services?category=Maintenance&min_price=50&max_price=200&sort=price_asc
```

---

### Error Handling

**All endpoints return consistent error format:**

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "email": ["Invalid email format"],
      "password": ["Password must be at least 8 characters"]
    }
  }
}
```

**Common Error Codes:**
- `VALIDATION_ERROR` - Input validation failed
- `AUTHENTICATION_ERROR` - Not authenticated
- `AUTHORIZATION_ERROR` - Not authorized
- `NOT_FOUND` - Resource not found
- `CONFLICT` - Resource conflict (duplicate)
- `RATE_LIMIT_EXCEEDED` - Too many requests
- `SERVER_ERROR` - Internal server error

---

### Rate Limiting

**Default Limits:**
- 100 requests per minute per user
- 1000 requests per hour per user

**Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1698854400
```

**Rate Limit Exceeded (429):**
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests",
    "retry_after": 60
  }
}
```

---

### Webhooks

**Available Events:**
- `appointment.created`
- `appointment.confirmed`
- `appointment.completed`
- `appointment.cancelled`
- `payment.succeeded`
- `payment.failed`
- `review.created`

**Webhook Payload:**
```json
{
  "id": "evt_abc123",
  "type": "appointment.completed",
  "data": {
    "appointment_id": "apt_booking123",
    // ... event-specific data
  },
  "created_at": "2025-11-05T11:00:00Z"
}
```

**Setup:** Contact API support to configure webhooks

---

## Error Codes

### Authentication Errors (401)
- `INVALID_CREDENTIALS` - Email/password incorrect
- `TOKEN_EXPIRED` - Access token expired
- `TOKEN_INVALID` - Token malformed or invalid
- `TOKEN_REVOKED` - Token has been revoked
- `EMAIL_NOT_VERIFIED` - Email verification required

### Authorization Errors (403)
- `INSUFFICIENT_PERMISSIONS` - User lacks required permissions
- `ACCOUNT_SUSPENDED` - Account has been suspended
- `ACCOUNT_LOCKED` - Account locked due to failed attempts
- `RESOURCE_FORBIDDEN` - Cannot access this resource

### Validation Errors (422)
- `VALIDATION_ERROR` - Input validation failed
- `INVALID_EMAIL` - Email format invalid
- `INVALID_PHONE` - Phone number format invalid
- `PASSWORD_TOO_WEAK` - Password doesn't meet requirements
- `INVALID_DATE` - Date format invalid
- `INVALID_TIME_SLOT` - Time slot not available

### Resource Errors (404)
- `USER_NOT_FOUND` - User doesn't exist
- `VEHICLE_NOT_FOUND` - Vehicle doesn't exist
- `SERVICE_NOT_FOUND` - Service doesn't exist
- `APPOINTMENT_NOT_FOUND` - Appointment doesn't exist
- `PAYMENT_NOT_FOUND` - Payment doesn't exist

### Conflict Errors (409)
- `EMAIL_EXISTS` - Email already registered
- `LICENSE_PLATE_EXISTS` - License plate already exists
- `APPOINTMENT_CONFLICT` - Time slot no longer available
- `ALREADY_REVIEWED` - Appointment already reviewed

### Business Logic Errors (400)
- `APPOINTMENT_TOO_SOON` - Cannot book within minimum time
- `CANCELLATION_DEADLINE_PASSED` - Too late to cancel
- `INSUFFICIENT_LOYALTY_POINTS` - Not enough points
- `SERVICE_UNAVAILABLE` - Service not available for vehicle
- `LOCATION_CLOSED` - Location not operating at selected time

### Payment Errors (402)
- `PAYMENT_FAILED` - Payment processing failed
- `CARD_DECLINED` - Card was declined
- `INSUFFICIENT_FUNDS` - Card has insufficient funds
- `INVALID_CARD` - Card number invalid

### Server Errors (500)
- `INTERNAL_SERVER_ERROR` - Unexpected server error
- `DATABASE_ERROR` - Database operation failed
- `EXTERNAL_SERVICE_ERROR` - Third-party service failed

---

## API Versioning

**Current Version:** v1

**Base URL:** `https://api.towncar.com/v1`

**Version Header (optional):**
```
API-Version: 1.0
```

**Deprecation Notice:**
When endpoints are deprecated, you'll receive:
```
Deprecation: true
Sunset: Sat, 31 Dec 2025 23:59:59 GMT
Link: <https://docs.towncar.com/api/v2>; rel="successor-version"
```

---

## SDK Support

**Official SDKs:**
- JavaScript/TypeScript: `npm install @towncar/api-client`
- Dart/Flutter: `towncar_api: ^1.0.0`
- Python: `pip install towncar-api`
- Ruby: `gem install towncar-api`

**Community SDKs:**
- PHP: Available on GitHub
- Java: Available on GitHub

---

## Support

**API Documentation:** https://docs.towncar.com/api

**Status Page:** https://status.towncar.com

**Support Email:** api-support@towncar.com

**Developer Forum:** https://community.towncar.com/developers

**Report Issues:** https://github.com/towncar/api-issues

---

*Last Updated: October 30, 2025*
*API Version: 1.0*
*Copyright 2025 Town Car, Inc. All rights reserved.*
