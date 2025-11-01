# API Endpoints Reference - Mobile Apps

This document lists all API endpoints used by the Town Car mobile applications (Customer and Admin apps).

---

## Authentication Endpoints

### POST /auth/login
**Description:** User login
**Used by:** Both Customer and Admin apps

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "role": "customer"
    },
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
  }
}
```

---

### POST /auth/register
**Description:** User registration
**Used by:** Customer app

**Request:**
```json
{
  "email": "newuser@example.com",
  "password": "password123",
  "first_name": "Jane",
  "last_name": "Doe",
  "phone": "+1234567890"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "email": "newuser@example.com",
      "first_name": "Jane",
      "last_name": "Doe",
      "role": "customer"
    },
    "access_token": "...",
    "refresh_token": "..."
  }
}
```

---

### POST /auth/refresh
**Description:** Refresh access token
**Used by:** Both apps (automatically via ApiService)

**Request:**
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
    "access_token": "new_access_token",
    "refresh_token": "new_refresh_token"
  }
}
```

---

### POST /auth/logout
**Description:** User logout
**Used by:** Both apps

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## Vehicle Endpoints

### GET /vehicles/my-vehicles
**Description:** Get all vehicles for the authenticated user
**Used by:** Customer app - Vehicles screen

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `page` (optional) - Page number (default: 1)
- `limit` (optional) - Items per page (default: 20)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "vehicle_id",
      "user_id": "user_id",
      "make": "Toyota",
      "model": "Camry",
      "year": 2020,
      "color": "Blue",
      "license_plate": "ABC123",
      "vin": "1HGBH41JXMN109186",
      "type": "Sedan",
      "mileage": 45000,
      "notes": "Regular maintenance required",
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-10-30T15:20:00Z"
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
**Description:** Get single vehicle by ID
**Used by:** Customer app - Vehicle details

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "vehicle_id",
    "user_id": "user_id",
    "make": "Toyota",
    "model": "Camry",
    "year": 2020,
    "color": "Blue",
    "license_plate": "ABC123",
    "vin": "1HGBH41JXMN109186",
    "type": "Sedan",
    "mileage": 45000,
    "notes": "Regular maintenance required",
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-10-30T15:20:00Z"
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "error": {
    "code": "VEHICLE_NOT_FOUND",
    "message": "Vehicle not found"
  }
}
```

---

### POST /vehicles
**Description:** Create new vehicle
**Used by:** Customer app - Add vehicle screen

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request:**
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
  "notes": "New vehicle"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "new_vehicle_id",
    "user_id": "user_id",
    "make": "Honda",
    "model": "Accord",
    // ... all fields
  }
}
```

---

### PUT /vehicles/:id
**Description:** Update existing vehicle
**Used by:** Customer app - Edit vehicle screen

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request:**
```json
{
  "color": "Black",
  "mileage": 50000,
  "notes": "Updated color and mileage"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "vehicle_id",
    // ... updated vehicle data
  }
}
```

---

### DELETE /vehicles/:id
**Description:** Delete vehicle
**Used by:** Customer app - Vehicles screen (delete action)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Vehicle deleted successfully"
}
```

---

### PATCH /vehicles/:id/mileage
**Description:** Update vehicle mileage
**Used by:** Customer app - Update mileage feature

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request:**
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
    "id": "vehicle_id",
    "mileage": 55000,
    // ... other vehicle data
  }
}
```

---

### GET /vehicles/:id/service-history
**Description:** Get service history for a vehicle
**Used by:** Customer app - Vehicle details

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "appointment_id",
      "vehicle_id": "vehicle_id",
      "service_name": "Oil Change",
      "date": "2024-09-15",
      "status": "completed",
      "cost": 45.00,
      "notes": "Regular oil change completed"
    }
  ]
}
```

---

## Service Endpoints

### GET /services
**Description:** Get all services with optional filters
**Used by:** Customer app - Services list screen

**Query Parameters:**
- `category` (optional) - Filter by category
- `search` (optional) - Search query
- `page` (optional) - Page number (default: 1)
- `limit` (optional) - Items per page (default: 20)

**Example Request:**
```
GET /services?category=Oil Change&search=synthetic&page=1&limit=20
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "service_id",
      "name": "Synthetic Oil Change",
      "description": "Full synthetic oil change with filter replacement",
      "category": "Oil Change",
      "price": 79.99,
      "duration_minutes": 45,
      "image_url": "https://example.com/images/oil-change.jpg",
      "is_active": true,
      "features": [
        "Up to 5 quarts of synthetic oil",
        "Oil filter replacement",
        "Multi-point inspection"
      ],
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-10-15T12:00:00Z"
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
**Description:** Get single service by ID
**Used by:** Customer app - Service details screen

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "service_id",
    "name": "Brake Pad Replacement",
    "description": "Complete brake pad replacement for front or rear",
    "category": "Brake Service",
    "price": 199.99,
    "duration_minutes": 120,
    "image_url": "https://example.com/images/brake-service.jpg",
    "is_active": true,
    "features": [
      "New brake pads",
      "Brake inspection",
      "Rotor inspection"
    ],
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-10-15T12:00:00Z"
  }
}
```

---

### GET /services/popular
**Description:** Get popular services
**Used by:** Customer app - Home screen

**Query Parameters:**
- `limit` (optional) - Number of items (default: 5)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "service_id",
      "name": "Oil Change",
      // ... service data
      "booking_count": 1250
    }
  ]
}
```

---

### GET /services/categories
**Description:** Get all service categories
**Used by:** Customer app - Services filter

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    "Oil Change",
    "Tire Service",
    "Brake Service",
    "Engine Diagnostics",
    "Transmission Service",
    "Battery Service",
    "Air Conditioning",
    "Wheel Alignment"
  ]
}
```

---

### GET /services/search
**Description:** Search services
**Used by:** Customer app - Services search

**Query Parameters:**
- `q` (required) - Search query

**Example Request:**
```
GET /services/search?q=brake
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "service_id",
      "name": "Brake Pad Replacement",
      // ... service data
    }
  ]
}
```

---

## Appointments Endpoints (Phase 2 - Not Yet Implemented)

### GET /appointments/my-appointments
**Description:** Get all appointments for authenticated user
**Status:** STUB - Will be implemented in Phase 2

**Query Parameters:**
- `status` (optional) - Filter by status
- `page` (optional)
- `limit` (optional)

---

### POST /appointments
**Description:** Create new appointment
**Status:** STUB - Will be implemented in Phase 2

**Request:**
```json
{
  "vehicle_id": "vehicle_id",
  "service_id": "service_id",
  "preferred_date": "2024-11-15",
  "preferred_time": "10:00",
  "notes": "Customer notes"
}
```

---

### GET /appointments/:id
**Description:** Get appointment by ID
**Status:** STUB - Will be implemented in Phase 2

---

### PUT /appointments/:id
**Description:** Update appointment
**Status:** STUB - Will be implemented in Phase 2

---

### PATCH /appointments/:id/cancel
**Description:** Cancel appointment
**Status:** STUB - Will be implemented in Phase 2

---

## Error Response Format

All endpoints follow a consistent error response format:

**Standard Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      // Optional additional error details
    }
  }
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid/expired token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `422` - Unprocessable Entity (validation failed)
- `500` - Internal Server Error

---

## Authentication

All endpoints except login and register require authentication.

**Authorization Header:**
```
Authorization: Bearer <access_token>
```

The mobile app automatically includes this header via the ApiService interceptor.

**Token Refresh:**
When an API call returns 401, the app automatically:
1. Calls `/auth/refresh` with the refresh token
2. Stores new tokens
3. Retries the original request

---

## Pagination

List endpoints support pagination with query parameters:
- `page` - Page number (1-indexed)
- `limit` - Items per page

Response includes pagination metadata:
```json
{
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}
```

---

## Notes

1. All timestamps are in ISO 8601 format (UTC)
2. All prices are in USD (decimal numbers)
3. All IDs are UUIDs (strings)
4. Image URLs are absolute URLs
5. Boolean values are true/false (not "true"/"false" strings)

---

## Mobile App Usage

### Customer App Endpoints:
- Authentication: All auth endpoints
- Vehicles: All vehicle endpoints
- Services: All service endpoints (read-only)
- Appointments: Will use all appointment endpoints (Phase 2)

### Admin App Endpoints (Future):
- Authentication: Login/logout
- Dashboard: Custom admin endpoints
- Services: CRUD operations
- Customers: Customer management endpoints
- Staff: Staff management endpoints
- Inventory: Inventory management endpoints

---

## Testing with Postman/Curl

**Example: Get services**
```bash
curl -X GET \
  'http://localhost:3000/api/v1/services?category=Oil Change' \
  -H 'Authorization: Bearer YOUR_ACCESS_TOKEN'
```

**Example: Create vehicle**
```bash
curl -X POST \
  'http://localhost:3000/api/v1/vehicles' \
  -H 'Authorization: Bearer YOUR_ACCESS_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "make": "Toyota",
    "model": "Camry",
    "year": 2020,
    "color": "Blue",
    "license_plate": "ABC123",
    "vin": "1HGBH41JXMN109186",
    "type": "Sedan"
  }'
```

---

This document will be updated as new endpoints are added in future phases.
