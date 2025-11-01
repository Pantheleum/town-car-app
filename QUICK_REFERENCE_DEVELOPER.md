# Town Car - Developer Quick Reference

**Version 1.0** | One-Page Cheatsheet for Developers

---

## API Basics

**Base URL:** `https://api.towncar.com/v1`

**Authentication:**
```bash
Authorization: Bearer <access_token>
```

**Response Format:**
```json
{
  "success": true/false,
  "data": {...},
  "error": {...}
}
```

---

## Quick Start

### 1. Authentication

```bash
# Register
curl -X POST https://api.towncar.com/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"Pass123!","first_name":"John","last_name":"Doe","phone":"+1234567890"}'

# Login
curl -X POST https://api.towncar.com/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"Pass123!"}'

# Returns: access_token, refresh_token
```

### 2. Make Authenticated Request

```bash
curl -X GET https://api.towncar.com/v1/vehicles/my-vehicles \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 3. Refresh Token

```bash
curl -X POST https://api.towncar.com/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refresh_token":"YOUR_REFRESH_TOKEN"}'
```

---

## Common Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login user |
| POST | `/auth/register` | Register user |
| POST | `/auth/refresh` | Refresh token |
| GET | `/users/me` | Get current user |
| GET | `/vehicles/my-vehicles` | Get user's vehicles |
| POST | `/vehicles` | Add vehicle |
| GET | `/services` | List services |
| GET | `/services/:id` | Get service details |
| POST | `/appointments` | Create appointment |
| GET | `/appointments/my-appointments` | Get user's appointments |
| GET | `/appointments/:id` | Get appointment details |
| PATCH | `/appointments/:id/cancel` | Cancel appointment |
| GET | `/payments/methods` | Get payment methods |
| POST | `/payments/methods` | Add payment method |

---

## JavaScript Example

```javascript
class TownCarAPI {
  constructor() {
    this.baseURL = 'https://api.towncar.com/v1';
    this.token = localStorage.getItem('access_token');
  }

  async request(endpoint, options = {}) {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`,
        ...options.headers
      }
    });

    if (response.status === 401) {
      await this.refreshToken();
      return this.request(endpoint, options);
    }

    return response.json();
  }

  async get(endpoint) {
    return this.request(endpoint);
  }

  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }
}

// Usage
const api = new TownCarAPI();
const vehicles = await api.get('/vehicles/my-vehicles');
```

---

## Flutter/Dart Example

```dart
class TownCarAPI {
  final String baseURL = 'https://api.towncar.com/v1';
  final Dio dio = Dio();

  TownCarAPI() {
    dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await getAccessToken();
        options.headers['Authorization'] = 'Bearer $token';
        return handler.next(options);
      },
      onError: (error, handler) async {
        if (error.response?.statusCode == 401) {
          await refreshToken();
          return handler.resolve(await retry(error.requestOptions));
        }
        return handler.next(error);
      },
    ));
  }

  Future<List<Vehicle>> getVehicles() async {
    final response = await dio.get('$baseURL/vehicles/my-vehicles');
    return (response.data['data'] as List)
        .map((json) => Vehicle.fromJson(json))
        .toList();
  }
}
```

---

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid/expired token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Duplicate resource |
| 422 | Validation Error - Input validation failed |
| 429 | Rate Limit Exceeded - Too many requests |
| 500 | Server Error - Internal error |

---

## Rate Limiting

**Limits:**
- 100 requests/minute per user
- 1,000 requests/hour per user

**Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1698854400
```

---

## Common Workflows

### Book Appointment

```javascript
// 1. Get services
const services = await api.get('/services');

// 2. Get vehicles
const vehicles = await api.get('/vehicles/my-vehicles');

// 3. Check availability
const availability = await api.get(
  `/services/${serviceId}/availability?vehicle_id=${vehicleId}&date=2025-11-05`
);

// 4. Create appointment
const appointment = await api.post('/appointments', {
  vehicle_id: vehicleId,
  service_id: serviceId,
  location_id: locationId,
  preferred_date: '2025-11-05',
  preferred_time: '10:00'
});
```

### Process Payment

```javascript
// 1. Get payment methods
const methods = await api.get('/payments/methods');

// 2. Create payment intent
const intent = await api.post('/payments/intents', {
  appointment_id: appointmentId,
  payment_method_id: methods.data[0].id
});

// 3. Confirm payment
const payment = await api.post(`/payments/${intent.data.payment_intent_id}/confirm`, {
  payment_intent_id: intent.data.payment_intent_id
});
```

---

## Testing

**Staging URL:** `https://api-staging.towncar.com/v1`

**Test Credentials:**
```
Email: test@towncar.com
Password: Test123!
```

**Test Card (Stripe):**
```
Card: 4242 4242 4242 4242
Exp: Any future date
CVV: Any 3 digits
```

---

## Pagination

```javascript
// Request
GET /services?page=2&limit=20

// Response includes
{
  "data": [...],
  "pagination": {
    "page": 2,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}
```

---

## Best Practices

✅ **Always** refresh token on 401
✅ **Cache** non-changing data (services)
✅ **Handle** errors gracefully
✅ **Validate** input before sending
✅ **Store** tokens securely
✅ **Use** HTTPS only

❌ **Never** expose tokens in URLs
❌ **Never** hardcode credentials
❌ **Never** ignore rate limits
❌ **Never** store cards locally

---

## Useful Resources

**Documentation:** https://docs.towncar.com/api
**Integration Guide:** https://docs.towncar.com/integration
**Postman Collection:** Available in repo
**Code Examples:** https://github.com/towncar/examples

---

## Support

**Email:** api-support@towncar.com
**Forum:** https://community.towncar.com/developers
**Issues:** https://github.com/towncar/api-issues

---

*Full API reference: API_REFERENCE.md | Integration guide: API_INTEGRATION_GUIDE.md*
