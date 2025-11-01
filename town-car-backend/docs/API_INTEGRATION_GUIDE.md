# Town Car API Integration Guide

**Version:** 1.0
**Last Updated:** October 30, 2025

A practical guide for integrating with the Town Car API.

---

## Table of Contents

1. [Getting Started](#getting-started)
2. [Authentication Flow](#authentication-flow)
3. [Common Workflows](#common-workflows)
4. [Error Handling](#error-handling)
5. [Rate Limiting](#rate-limiting)
6. [Best Practices](#best-practices)
7. [Code Examples](#code-examples)
8. [Testing](#testing)

---

## Getting Started

### Prerequisites

- API credentials (contact api-support@towncar.com)
- HTTPS support required
- JSON support in your application

### Base URLs

```
Production: https://api.towncar.com/v1
Staging:    https://api-staging.towncar.com/v1
```

### Quick Start

**1. Register a User**
```bash
curl -X POST https://api.towncar.com/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "+1234567890"
  }'
```

**2. Get Access Token**
```bash
curl -X POST https://api.towncar.com/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!"
  }'
```

**3. Make Authenticated Request**
```bash
curl -X GET https://api.towncar.com/v1/services \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Authentication Flow

### User Registration & Login

```javascript
// Register new user
const registerUser = async () => {
  const response = await fetch('https://api.towncar.com/v1/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: 'user@example.com',
      password: 'SecurePass123!',
      first_name: 'John',
      last_name: 'Doe',
      phone: '+1234567890'
    })
  });

  const data = await response.json();

  if (data.success) {
    // Store tokens securely
    localStorage.setItem('access_token', data.data.access_token);
    localStorage.setItem('refresh_token', data.data.refresh_token);
    return data.data.user;
  }

  throw new Error(data.error.message);
};

// Login existing user
const loginUser = async (email, password) => {
  const response = await fetch('https://api.towncar.com/v1/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();

  if (data.success) {
    localStorage.setItem('access_token', data.data.access_token);
    localStorage.setItem('refresh_token', data.data.refresh_token);
    return data.data.user;
  }

  throw new Error(data.error.message);
};
```

### Token Refresh

```javascript
const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem('refresh_token');

  const response = await fetch('https://api.towncar.com/v1/auth/refresh', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      refresh_token: refreshToken
    })
  });

  const data = await response.json();

  if (data.success) {
    localStorage.setItem('access_token', data.data.access_token);
    localStorage.setItem('refresh_token', data.data.refresh_token);
    return data.data.access_token;
  }

  // Refresh failed, redirect to login
  window.location.href = '/login';
};
```

### API Client with Auto-Refresh

```javascript
class TownCarAPIClient {
  constructor() {
    this.baseURL = 'https://api.towncar.com/v1';
  }

  async request(endpoint, options = {}) {
    const accessToken = localStorage.getItem('access_token');

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
        ...options.headers
      }
    });

    // If token expired, refresh and retry
    if (response.status === 401) {
      await refreshAccessToken();
      const newToken = localStorage.getItem('access_token');

      return fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${newToken}`,
          ...options.headers
        }
      });
    }

    return response;
  }

  async get(endpoint) {
    const response = await this.request(endpoint);
    return response.json();
  }

  async post(endpoint, data) {
    const response = await this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return response.json();
  }

  async put(endpoint, data) {
    const response = await this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
    return response.json();
  }

  async delete(endpoint) {
    const response = await this.request(endpoint, {
      method: 'DELETE'
    });
    return response.json();
  }
}

// Usage
const api = new TownCarAPIClient();
const vehicles = await api.get('/vehicles/my-vehicles');
```

---

## Common Workflows

### 1. Browse and Book Service

```javascript
// Step 1: Browse services
const browseServices = async () => {
  const services = await api.get('/services?category=Maintenance&limit=20');
  return services.data;
};

// Step 2: Check availability
const checkAvailability = async (serviceId, vehicleId, date) => {
  const availability = await api.get(
    `/services/${serviceId}/availability?vehicle_id=${vehicleId}&date=${date}`
  );
  return availability.data;
};

// Step 3: Create appointment
const bookAppointment = async (appointmentData) => {
  const appointment = await api.post('/appointments', {
    vehicle_id: appointmentData.vehicleId,
    service_id: appointmentData.serviceId,
    location_id: appointmentData.locationId,
    preferred_date: appointmentData.date,
    preferred_time: appointmentData.time,
    customer_notes: appointmentData.notes
  });

  return appointment.data;
};

// Complete workflow
const completeBookingWorkflow = async () => {
  // 1. Get services
  const services = await browseServices();
  const selectedService = services[0];

  // 2. Get user's vehicles
  const vehicles = await api.get('/vehicles/my-vehicles');
  const selectedVehicle = vehicles.data[0];

  // 3. Check availability
  const availability = await checkAvailability(
    selectedService.id,
    selectedVehicle.id,
    '2025-11-05'
  );

  // 4. Book appointment
  const appointment = await bookAppointment({
    vehicleId: selectedVehicle.id,
    serviceId: selectedService.id,
    locationId: availability.available_dates[0].slots[0].location_id,
    date: '2025-11-05',
    time: '10:00',
    notes: 'Please check tire pressure'
  });

  console.log('Appointment booked:', appointment);
};
```

### 2. Manage Vehicles

```javascript
// Add vehicle
const addVehicle = async () => {
  const vehicle = await api.post('/vehicles', {
    make: 'Toyota',
    model: 'Camry',
    year: 2020,
    color: 'Blue',
    license_plate: 'ABC123',
    vin: '1HGBH41JXMN109186',
    type: 'Sedan',
    mileage: 45000
  });

  return vehicle.data;
};

// Update vehicle
const updateVehicle = async (vehicleId, updates) => {
  const vehicle = await api.put(`/vehicles/${vehicleId}`, updates);
  return vehicle.data;
};

// Get service history
const getServiceHistory = async (vehicleId) => {
  const history = await api.get(`/vehicles/${vehicleId}/service-history`);
  return history.data;
};

// Delete vehicle
const deleteVehicle = async (vehicleId) => {
  await api.delete(`/vehicles/${vehicleId}`);
};
```

### 3. Process Payment

```javascript
// Add payment method (using Stripe)
const addPaymentMethod = async (stripeToken) => {
  const paymentMethod = await api.post('/payments/methods', {
    type: 'card',
    token: stripeToken,
    set_as_default: true
  });

  return paymentMethod.data;
};

// Create payment intent
const createPaymentIntent = async (appointmentId, paymentMethodId) => {
  const intent = await api.post('/payments/intents', {
    appointment_id: appointmentId,
    payment_method_id: paymentMethodId,
    use_loyalty_points: 0
  });

  return intent.data;
};

// Confirm payment
const confirmPayment = async (paymentIntentId) => {
  const payment = await api.post(`/payments/${paymentIntentId}/confirm`, {
    payment_intent_id: paymentIntentId
  });

  return payment.data;
};

// Complete payment workflow
const processPayment = async (appointmentId) => {
  // 1. Get payment methods
  const methods = await api.get('/payments/methods');
  const defaultMethod = methods.data.find(m => m.is_default);

  // 2. Create payment intent
  const intent = await createPaymentIntent(appointmentId, defaultMethod.id);

  // 3. Confirm payment
  const payment = await confirmPayment(intent.payment_intent_id);

  console.log('Payment successful:', payment);
  return payment;
};
```

### 4. Track Appointment

```javascript
// Get real-time status
const trackAppointment = async (appointmentId) => {
  const status = await api.get(`/appointments/${appointmentId}/status`);
  return status.data;
};

// Poll for updates
const pollAppointmentStatus = (appointmentId, callback) => {
  const interval = setInterval(async () => {
    try {
      const status = await trackAppointment(appointmentId);
      callback(status);

      // Stop polling when completed
      if (status.status === 'completed') {
        clearInterval(interval);
      }
    } catch (error) {
      console.error('Error polling status:', error);
    }
  }, 30000); // Poll every 30 seconds

  return () => clearInterval(interval); // Return cleanup function
};

// Usage
const stopPolling = pollAppointmentStatus('apt_123', (status) => {
  console.log('Appointment progress:', status.progress_percentage + '%');
  console.log('Current step:', status.current_step);
});
```

### 5. Leave Review

```javascript
const submitReview = async (appointmentId, rating, review) => {
  const response = await api.post('/reviews', {
    appointment_id: appointmentId,
    rating: rating,
    technician_rating: rating,
    review: review,
    would_recommend: rating >= 4,
    tags: rating === 5 ? ['professional', 'quick'] : []
  });

  return response.data;
};
```

---

## Error Handling

### Standard Error Response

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

### Error Handling Best Practices

```javascript
class APIError extends Error {
  constructor(code, message, details = null) {
    super(message);
    this.code = code;
    this.details = details;
  }
}

const handleAPIError = (errorResponse) => {
  const { code, message, details } = errorResponse.error;

  switch (code) {
    case 'VALIDATION_ERROR':
      // Show validation errors to user
      return new APIError(code, message, details);

    case 'AUTHENTICATION_ERROR':
      // Redirect to login
      window.location.href = '/login';
      break;

    case 'RATE_LIMIT_EXCEEDED':
      // Show rate limit message
      return new APIError(code, 'Too many requests. Please try again later.');

    case 'NOT_FOUND':
      // Show 404 page
      return new APIError(code, message);

    default:
      // Generic error
      return new APIError(code, 'An error occurred. Please try again.');
  }
};

// Usage with API client
const safeAPICall = async (apiCall) => {
  try {
    const response = await apiCall();

    if (!response.success) {
      throw handleAPIError(response);
    }

    return response.data;
  } catch (error) {
    if (error instanceof APIError) {
      // Handle known API error
      console.error(`API Error [${error.code}]:`, error.message);
      if (error.details) {
        console.error('Details:', error.details);
      }
    } else {
      // Handle network error
      console.error('Network Error:', error);
    }

    throw error;
  }
};
```

---

## Rate Limiting

### Rate Limit Headers

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1698854400
```

### Handling Rate Limits

```javascript
class RateLimitedAPIClient extends TownCarAPIClient {
  async request(endpoint, options = {}) {
    const response = await super.request(endpoint, options);

    // Check rate limit headers
    const remaining = response.headers.get('X-RateLimit-Remaining');
    const reset = response.headers.get('X-RateLimit-Reset');

    if (remaining !== null) {
      console.log(`Rate limit: ${remaining} requests remaining`);

      if (parseInt(remaining) < 10) {
        console.warn('Approaching rate limit!');
      }
    }

    // Handle 429 response
    if (response.status === 429) {
      const resetTime = new Date(parseInt(reset) * 1000);
      const waitTime = resetTime - new Date();

      console.log(`Rate limited. Retry after ${waitTime}ms`);

      // Wait and retry
      await new Promise(resolve => setTimeout(resolve, waitTime));
      return this.request(endpoint, options);
    }

    return response;
  }
}
```

---

## Best Practices

### 1. Security

**Store Tokens Securely:**
```javascript
// Good: Use secure storage
const secureStorage = {
  setToken: (key, value) => {
    // Use httpOnly cookies or secure storage
    document.cookie = `${key}=${value}; Secure; HttpOnly; SameSite=Strict`;
  }
};

// Bad: Vulnerable to XSS
localStorage.setItem('access_token', token);
```

**Never Expose Tokens:**
```javascript
// Good: Server-side API calls
app.post('/api/proxy/booking', authenticateUser, async (req, res) => {
  const response = await fetch('https://api.towncar.com/v1/appointments', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${req.user.accessToken}`
    },
    body: JSON.stringify(req.body)
  });
  res.json(await response.json());
});

// Bad: Exposing token in client-side code
const token = 'hardcoded_token_12345'; // Never do this!
```

### 2. Performance

**Implement Caching:**
```javascript
class CachedAPIClient extends TownCarAPIClient {
  constructor() {
    super();
    this.cache = new Map();
    this.cacheDuration = 5 * 60 * 1000; // 5 minutes
  }

  async get(endpoint) {
    const cacheKey = endpoint;
    const cached = this.cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < this.cacheDuration) {
      return cached.data;
    }

    const data = await super.get(endpoint);
    this.cache.set(cacheKey, {
      data,
      timestamp: Date.now()
    });

    return data;
  }
}
```

**Batch Requests:**
```javascript
// Good: Single request for multiple vehicles
const vehicles = await api.get('/vehicles/my-vehicles?limit=100');

// Bad: Multiple requests
const vehicle1 = await api.get('/vehicles/veh_1');
const vehicle2 = await api.get('/vehicles/veh_2');
const vehicle3 = await api.get('/vehicles/veh_3');
```

### 3. User Experience

**Optimistic Updates:**
```javascript
const optimisticUpdate = async (updateFn, rollbackFn) => {
  // Update UI immediately
  updateFn();

  try {
    // Make API call
    await api.post('/appointments', appointmentData);
  } catch (error) {
    // Rollback on error
    rollbackFn();
    throw error;
  }
};
```

**Loading States:**
```javascript
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

const fetchData = async () => {
  setLoading(true);
  setError(null);

  try {
    const data = await api.get('/services');
    // Update state with data
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};
```

### 4. Pagination

```javascript
const fetchAllPages = async (endpoint, limit = 20) => {
  let allData = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const response = await api.get(`${endpoint}?page=${page}&limit=${limit}`);
    allData = [...allData, ...response.data];

    hasMore = response.pagination.page < response.pagination.pages;
    page++;
  }

  return allData;
};
```

---

## Code Examples

### React Integration

```jsx
import { createContext, useContext, useState, useEffect } from 'react';

const APIContext = createContext();

export const APIProvider = ({ children }) => {
  const [api] = useState(() => new TownCarAPIClient());
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Load user on mount
    const loadUser = async () => {
      try {
        const userData = await api.get('/users/me');
        setUser(userData.data);
      } catch (error) {
        console.error('Failed to load user:', error);
      }
    };

    if (localStorage.getItem('access_token')) {
      loadUser();
    }
  }, [api]);

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    setUser(response.data.user);
    return response.data;
  };

  const logout = async () => {
    await api.post('/auth/logout', {
      refresh_token: localStorage.getItem('refresh_token')
    });
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
  };

  return (
    <APIContext.Provider value={{ api, user, login, logout }}>
      {children}
    </APIContext.Provider>
  );
};

export const useAPI = () => useContext(APIContext);

// Usage in component
const ServicesPage = () => {
  const { api } = useAPI();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const data = await api.get('/services?limit=20');
        setServices(data.data);
      } catch (error) {
        console.error('Error fetching services:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [api]);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {services.map(service => (
        <ServiceCard key={service.id} service={service} />
      ))}
    </div>
  );
};
```

### Flutter/Dart Integration

```dart
class TownCarAPIClient {
  final String baseURL = 'https://api.towncar.com/v1';
  final Dio dio = Dio();

  TownCarAPIClient() {
    // Add interceptor for auth
    dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await _getAccessToken();
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        return handler.next(options);
      },
      onError: (error, handler) async {
        if (error.response?.statusCode == 401) {
          // Token expired, refresh
          await _refreshToken();
          // Retry request
          return handler.resolve(await _retry(error.requestOptions));
        }
        return handler.next(error);
      },
    ));
  }

  Future<Response> _retry(RequestOptions requestOptions) async {
    final options = Options(
      method: requestOptions.method,
      headers: requestOptions.headers,
    );
    return dio.request(
      requestOptions.path,
      data: requestOptions.data,
      queryParameters: requestOptions.queryParameters,
      options: options,
    );
  }

  Future<String?> _getAccessToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('access_token');
  }

  Future<void> _refreshToken() async {
    final prefs = await SharedPreferences.getInstance();
    final refreshToken = prefs.getString('refresh_token');

    final response = await dio.post(
      '$baseURL/auth/refresh',
      data: {'refresh_token': refreshToken},
    );

    if (response.statusCode == 200) {
      await prefs.setString('access_token', response.data['data']['access_token']);
      await prefs.setString('refresh_token', response.data['data']['refresh_token']);
    }
  }

  Future<List<Service>> getServices() async {
    final response = await dio.get('$baseURL/services');
    return (response.data['data'] as List)
        .map((json) => Service.fromJson(json))
        .toList();
  }
}
```

---

## Testing

### Unit Testing

```javascript
// Mock API client for tests
class MockAPIClient {
  constructor() {
    this.responses = new Map();
  }

  mockResponse(endpoint, response) {
    this.responses.set(endpoint, response);
  }

  async get(endpoint) {
    return this.responses.get(endpoint) || { success: true, data: [] };
  }
}

// Test example
describe('Service Booking', () => {
  let api;

  beforeEach(() => {
    api = new MockAPIClient();
  });

  test('should book appointment successfully', async () => {
    api.mockResponse('/appointments', {
      success: true,
      data: {
        id: 'apt_123',
        status: 'confirmed'
      }
    });

    const result = await bookAppointment(api, {
      vehicleId: 'veh_1',
      serviceId: 'svc_1',
      date: '2025-11-05',
      time: '10:00'
    });

    expect(result.id).toBe('apt_123');
    expect(result.status).toBe('confirmed');
  });
});
```

### Integration Testing

```bash
# Test authentication
curl -X POST https://api-staging.towncar.com/v1/auth/register \
  -H "Content-Type: application/json" \
  -d @test-user.json

# Test booking flow
./test-booking-flow.sh
```

---

## Support

**Documentation:** https://docs.towncar.com/api
**API Status:** https://status.towncar.com
**Support Email:** api-support@towncar.com
**Developer Forum:** https://community.towncar.com/developers

---

*Last Updated: October 30, 2025*
*Copyright 2025 Town Car, Inc. All rights reserved.*
