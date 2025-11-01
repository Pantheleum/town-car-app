# Town Car API Documentation

Complete API documentation for Town Car Backend API v1.0

## Base URL

```
http://localhost:3000/api/v1
```

## Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <your_access_token>
```

## Response Format

All API responses follow this standard format:

### Success Response

```json
{
  "success": true,
  "message": "Success message",
  "data": { ... },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error message",
  "errors": [ ... ],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Paginated Response

```json
{
  "success": true,
  "message": "Success message",
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10,
    "hasMore": true
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Status Codes

- `200` - OK: Request successful
- `201` - Created: Resource created successfully
- `204` - No Content: Request successful, no data returned
- `400` - Bad Request: Invalid request data
- `401` - Unauthorized: Authentication required or failed
- `403` - Forbidden: Insufficient permissions
- `404` - Not Found: Resource not found
- `409` - Conflict: Resource already exists
- `500` - Internal Server Error: Server error

---

## Authentication Endpoints

### Register User

Create a new user account.

**Endpoint:** `POST /auth/register`

**Request Body:**

```json
{
  "email": "john.doe@example.com",
  "phoneNumber": "+1234567890",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "role": "CUSTOMER"
}
```

**Response:** `201 Created`

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "john.doe@example.com",
      "phoneNumber": "+1234567890",
      "firstName": "John",
      "lastName": "Doe",
      "role": "CUSTOMER",
      "status": "ACTIVE",
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Login

Authenticate and receive access tokens.

**Endpoint:** `POST /auth/login`

**Request Body:**

```json
{
  "emailOrPhone": "john.doe@example.com",
  "password": "SecurePass123!"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "john.doe@example.com",
      "phoneNumber": "+1234567890",
      "firstName": "John",
      "lastName": "Doe",
      "role": "CUSTOMER",
      "status": "ACTIVE"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Refresh Token

Get a new access token using refresh token.

**Endpoint:** `POST /auth/refresh-token`

**Request Body:**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Get Current User

Get authenticated user's profile.

**Endpoint:** `GET /auth/me`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "User profile retrieved successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "john.doe@example.com",
      "phoneNumber": "+1234567890",
      "firstName": "John",
      "lastName": "Doe",
      "role": "CUSTOMER",
      "status": "ACTIVE",
      "profileImage": "https://example.com/image.jpg"
    }
  }
}
```

---

### Logout

Invalidate refresh token.

**Endpoint:** `POST /auth/logout`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### Change Password

Change user password.

**Endpoint:** `PUT /auth/change-password`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "currentPassword": "OldPass123!",
  "newPassword": "NewPass123!",
  "confirmPassword": "NewPass123!"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Password changed successfully. Please login again."
}
```

---

### Forgot Password

Request password reset code.

**Endpoint:** `POST /auth/forgot-password`

**Request Body:**

```json
{
  "emailOrPhone": "john.doe@example.com"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "If an account exists, a reset code has been sent"
}
```

---

### Reset Password

Reset password using code.

**Endpoint:** `POST /auth/reset-password`

**Request Body:**

```json
{
  "emailOrPhone": "john.doe@example.com",
  "resetCode": "123456",
  "newPassword": "NewPass123!",
  "confirmPassword": "NewPass123!"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Password reset successfully. Please login with your new password."
}
```

---

## Vehicle Endpoints

### Add Vehicle

Add a new vehicle to user's account.

**Endpoint:** `POST /vehicles`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "make": "Toyota",
  "model": "Camry",
  "year": 2020,
  "color": "Silver",
  "licensePlate": "ABC123",
  "vin": "1HGBH41JXMN109186",
  "vehicleType": "SEDAN",
  "mileage": 45000
}
```

**Response:** `201 Created`

```json
{
  "success": true,
  "message": "Vehicle added successfully",
  "data": {
    "id": "uuid",
    "make": "Toyota",
    "model": "Camry",
    "year": 2020,
    "color": "Silver",
    "licensePlate": "ABC123",
    "vehicleType": "SEDAN",
    "mileage": 45000,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### Get My Vehicles

Get all vehicles for authenticated user.

**Endpoint:** `GET /vehicles/my-vehicles`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Vehicles retrieved successfully",
  "data": [
    {
      "id": "uuid",
      "make": "Toyota",
      "model": "Camry",
      "year": 2020,
      "color": "Silver",
      "licensePlate": "ABC123",
      "mileage": 45000,
      "imageUrl": "https://example.com/vehicle.jpg"
    }
  ]
}
```

---

## Service Endpoints

### Get All Services

Get list of all available services.

**Endpoint:** `GET /services`

**Query Parameters:**
- `category` (optional): Filter by category
- `page` (optional): Page number
- `limit` (optional): Items per page

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Services retrieved successfully",
  "data": [
    {
      "id": "uuid",
      "name": "Oil Change",
      "description": "Standard oil change with filter replacement",
      "category": "OIL_CHANGE",
      "basePrice": 49.99,
      "estimatedTime": 30,
      "imageUrl": "https://example.com/service.jpg"
    }
  ]
}
```

---

## Appointment Endpoints

### Create Appointment

Book a new service appointment.

**Endpoint:** `POST /appointments`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "vehicleId": "uuid",
  "appointmentDate": "2024-01-20",
  "appointmentTime": "10:00",
  "services": [
    {
      "serviceId": "uuid",
      "quantity": 1
    }
  ],
  "notes": "Please check the brakes as well"
}
```

**Response:** `201 Created`

```json
{
  "success": true,
  "message": "Appointment created successfully",
  "data": {
    "id": "uuid",
    "appointmentDate": "2024-01-20T10:00:00.000Z",
    "status": "PENDING",
    "vehicle": {
      "make": "Toyota",
      "model": "Camry",
      "licensePlate": "ABC123"
    },
    "services": [
      {
        "name": "Oil Change",
        "price": 49.99
      }
    ],
    "estimatedCost": 49.99
  }
}
```

---

### Get Available Time Slots

Get available appointment slots for a specific date.

**Endpoint:** `GET /appointments/available-slots`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `date`: Date in YYYY-MM-DD format

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Available slots retrieved successfully",
  "data": {
    "date": "2024-01-20",
    "slots": [
      {
        "time": "09:00",
        "available": true
      },
      {
        "time": "10:00",
        "available": true
      },
      {
        "time": "11:00",
        "available": false
      }
    ]
  }
}
```

---

### Get My Appointments

Get all appointments for authenticated user.

**Endpoint:** `GET /appointments/my-appointments`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `status` (optional): Filter by status (PENDING, CONFIRMED, COMPLETED, CANCELLED)
- `page` (optional): Page number
- `limit` (optional): Items per page

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Appointments retrieved successfully",
  "data": [
    {
      "id": "uuid",
      "appointmentDate": "2024-01-20T10:00:00.000Z",
      "status": "CONFIRMED",
      "vehicle": {
        "make": "Toyota",
        "model": "Camry"
      },
      "services": ["Oil Change", "Tire Rotation"],
      "estimatedCost": 79.99
    }
  ]
}
```

---

### Cancel Appointment

Cancel an existing appointment.

**Endpoint:** `PUT /appointments/:id/cancel`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "reason": "Schedule conflict"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Appointment cancelled successfully"
}
```

---

## Payment Endpoints

### Create Payment Intent

Create a Stripe payment intent for an appointment.

**Endpoint:** `POST /payments/create-intent`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "appointmentId": "uuid",
  "paymentMethod": "CREDIT_CARD"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Payment intent created successfully",
  "data": {
    "clientSecret": "pi_xxxxx_secret_xxxxx",
    "paymentIntentId": "pi_xxxxx",
    "amount": 49.99
  }
}
```

---

### Get Payment History

Get payment history for authenticated user.

**Endpoint:** `GET /payments/my-payments`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `page` (optional): Page number
- `limit` (optional): Items per page

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Payment history retrieved successfully",
  "data": [
    {
      "id": "uuid",
      "amount": 49.99,
      "status": "COMPLETED",
      "paymentMethod": "CREDIT_CARD",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "appointment": {
        "appointmentDate": "2024-01-20T10:00:00.000Z",
        "vehicle": "Toyota Camry"
      }
    }
  ]
}
```

---

## Notification Endpoints

### Get My Notifications

Get notifications for authenticated user.

**Endpoint:** `GET /notifications/my-notifications`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `page` (optional): Page number
- `limit` (optional): Items per page
- `unread` (optional): true to get only unread notifications

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Notifications retrieved successfully",
  "data": [
    {
      "id": "uuid",
      "type": "APPOINTMENT_CONFIRMATION",
      "title": "Appointment Confirmed",
      "message": "Your appointment for Oil Change is confirmed for Jan 20, 2024 at 10:00 AM",
      "status": "READ",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

---

### Get Unread Count

Get count of unread notifications.

**Endpoint:** `GET /notifications/unread-count`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Unread count retrieved successfully",
  "data": {
    "count": 5
  }
}
```

---

### Mark Notification as Read

Mark a specific notification as read.

**Endpoint:** `PUT /notifications/:id/read`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Notification marked as read"
}
```

---

### Mark All as Read

Mark all notifications as read.

**Endpoint:** `PUT /notifications/mark-all-read`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "All notifications marked as read"
}
```

---

## Error Codes

### Validation Errors

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    },
    {
      "field": "password",
      "message": "Password must be at least 8 characters long"
    }
  ]
}
```

### Authentication Errors

```json
{
  "success": false,
  "message": "Not authorized to access this route",
  "statusCode": 401
}
```

### Resource Not Found

```json
{
  "success": false,
  "message": "Resource not found",
  "statusCode": 404
}
```

---

## Rate Limiting

API requests are rate-limited to prevent abuse:

- **General API**: 100 requests per 15 minutes
- **Authentication**: 5 requests per 15 minutes
- **Password Reset**: 3 requests per hour

When rate limit is exceeded:

```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

---

## Pagination

Endpoints that return lists support pagination:

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)

**Response includes:**

```json
{
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10,
    "hasMore": true
  }
}
```

---

## Filtering & Sorting

Many endpoints support filtering and sorting:

**Query Parameters:**
- `sort`: Field to sort by (e.g., `createdAt`, `-createdAt` for descending)
- `filter[field]`: Filter by field value

Example:
```
GET /appointments?status=CONFIRMED&sort=-createdAt&page=1&limit=10
```

---

## Webhooks

### Stripe Webhook

Endpoint for Stripe payment webhooks.

**Endpoint:** `POST /payments/webhook`

**Headers:**
- `Stripe-Signature`: Webhook signature

This endpoint handles Stripe webhook events for payment processing.

---

## Testing with cURL

### Register User

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "phoneNumber": "+1234567890",
    "password": "Test@123456",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "emailOrPhone": "test@example.com",
    "password": "Test@123456"
  }'
```

### Get Profile (with token)

```bash
curl -X GET http://localhost:3000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Postman Collection

A comprehensive Postman collection is available for testing all endpoints. Import the collection from `postman/towncar-api.json`.

---

## Support

For API support or questions:
- Email: api-support@towncar.com
- Documentation: https://docs.towncar.com
- Status Page: https://status.towncar.com
