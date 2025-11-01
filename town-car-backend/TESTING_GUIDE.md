# Town Car Backend - API Testing Guide

## Quick Start

### 1. Start the Server
```bash
npm run dev
```

### 2. Test Authentication (Required for protected endpoints)

#### Register New User
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "phoneNumber": "+1234567890",
    "password": "Test123!",
    "firstName": "John",
    "lastName": "Doe",
    "role": "CUSTOMER"
  }'
```

#### Login
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "emailOrPhone": "test@example.com",
    "password": "Test123!"
  }'
```

**Save the `accessToken` from the response for subsequent requests.**

---

## Vehicle Management API Tests

### Get Vehicle Makes (Public)
```bash
curl http://localhost:3000/api/v1/vehicles/makes
```

### Get Vehicle Models by Make (Public)
```bash
curl http://localhost:3000/api/v1/vehicles/makes/{MAKE_ID}/models
```

### Add New Vehicle (Authenticated)
```bash
curl -X POST http://localhost:3000/api/v1/vehicles \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "makeId": "uuid-from-makes-endpoint",
    "modelId": "uuid-from-models-endpoint",
    "licensePlate": "ABC123",
    "vin": "1HGBH41JXMN109186",
    "year": 2020,
    "color": "Blue",
    "mileage": 15000,
    "fuelType": "Gasoline",
    "transmissionType": "Automatic",
    "nickname": "My Blue Car"
  }'
```

### Get My Vehicles
```bash
curl http://localhost:3000/api/v1/vehicles/my-vehicles \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Vehicle by ID
```bash
curl http://localhost:3000/api/v1/vehicles/{VEHICLE_ID} \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Update Vehicle
```bash
curl -X PUT http://localhost:3000/api/v1/vehicles/{VEHICLE_ID} \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "color": "Red",
    "mileage": 16000,
    "notes": "Updated color and mileage"
  }'
```

### Update Vehicle Mileage
```bash
curl -X PATCH http://localhost:3000/api/v1/vehicles/{VEHICLE_ID}/mileage \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"mileage": 17000}'
```

### Get Service History
```bash
curl http://localhost:3000/api/v1/vehicles/{VEHICLE_ID}/service-history \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Maintenance Reminders
```bash
curl http://localhost:3000/api/v1/vehicles/{VEHICLE_ID}/maintenance-reminders \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Delete Vehicle
```bash
curl -X DELETE http://localhost:3000/api/v1/vehicles/{VEHICLE_ID} \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get All Vehicles (Admin/Staff only)
```bash
curl http://localhost:3000/api/v1/vehicles?page=1&limit=10&search=ABC \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

---

## Service Catalog API Tests

### Get All Services (Public)
```bash
curl "http://localhost:3000/api/v1/services?page=1&limit=10"
```

### Get Services with Filters
```bash
curl "http://localhost:3000/api/v1/services?category=OIL_CHANGE&minPrice=50&maxPrice=150&page=1&limit=10"
```

### Get Service by ID
```bash
curl http://localhost:3000/api/v1/services/{SERVICE_ID}
```

### Get Popular Services
```bash
curl http://localhost:3000/api/v1/services/popular?limit=5
```

### Get Service Categories
```bash
curl http://localhost:3000/api/v1/services/categories
```

### Get Services by Category
```bash
curl "http://localhost:3000/api/v1/services/category/OIL_CHANGE?page=1&limit=10"
```

### Search Services
```bash
curl "http://localhost:3000/api/v1/services/search?q=brake&page=1&limit=10"
```

### Create New Service (Admin only)
```bash
curl -X POST http://localhost:3000/api/v1/services \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Premium Oil Change",
    "description": "Full synthetic oil change with premium filter",
    "category": "OIL_CHANGE",
    "basePrice": 79.99,
    "duration": 45,
    "requiresInspection": false,
    "warrantyDuration": 90
  }'
```

### Update Service (Admin only)
```bash
curl -X PUT http://localhost:3000/api/v1/services/{SERVICE_ID} \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "basePrice": 89.99,
    "description": "Updated premium oil change service"
  }'
```

### Delete Service (Admin only)
```bash
curl -X DELETE http://localhost:3000/api/v1/services/{SERVICE_ID} \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

### Get Service Packages
```bash
curl "http://localhost:3000/api/v1/services/packages?validOnly=true&page=1&limit=10"
```

### Get Service Package by ID
```bash
curl http://localhost:3000/api/v1/services/packages/{PACKAGE_ID}
```

### Create Service Package (Admin only)
```bash
curl -X POST http://localhost:3000/api/v1/services/packages \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Complete Maintenance Package",
    "description": "Oil change, tire rotation, and brake inspection",
    "totalPrice": 149.99,
    "discountPercent": 15,
    "services": [
      {
        "serviceId": "service-uuid-1",
        "quantity": 1
      },
      {
        "serviceId": "service-uuid-2",
        "quantity": 1
      }
    ]
  }'
```

### Update Service Package (Admin only)
```bash
curl -X PUT http://localhost:3000/api/v1/services/packages/{PACKAGE_ID} \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "totalPrice": 139.99,
    "discountPercent": 20
  }'
```

### Delete Service Package (Admin only)
```bash
curl -X DELETE http://localhost:3000/api/v1/services/packages/{PACKAGE_ID} \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

---

## Service Category Values

Valid category values for filtering:
- `OIL_CHANGE`
- `BRAKE_SERVICE`
- `TIRE_SERVICE`
- `ENGINE_REPAIR`
- `TRANSMISSION`
- `ELECTRICAL`
- `AC_HEATING`
- `INSPECTION`
- `DETAILING`
- `DIAGNOSTIC`
- `BATTERY`
- `ALIGNMENT`
- `SUSPENSION`
- `EXHAUST`
- `OTHER`

---

## Common Query Parameters

### Pagination
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)

### Filtering
- `search` - Search term
- `category` - Service category
- `isActive` - Filter by active status (true/false)
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `orderBy` - Sort order (price, popularity, newest)

---

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "timestamp": "2025-10-30T12:00:00.000Z"
}
```

### Paginated Response
```json
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5,
    "hasMore": true,
    "hasPrevious": false,
    "nextPage": 2,
    "previousPage": null
  },
  "timestamp": "2025-10-30T12:00:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": null,
  "timestamp": "2025-10-30T12:00:00.000Z"
}
```

---

## Postman Collection

Import these endpoints into Postman for easier testing:

1. Create a new Collection
2. Add Environment variables:
   - `base_url` = `http://localhost:3000`
   - `access_token` = (set after login)
3. Import the curl commands above
4. Use `{{base_url}}` and `{{access_token}}` variables

---

## Testing Tips

1. **Always authenticate first** - Most endpoints require authentication
2. **Save IDs** - Save vehicle IDs, service IDs for subsequent requests
3. **Check validation** - Try invalid data to test validators
4. **Test pagination** - Try different page and limit values
5. **Test filtering** - Use various filter combinations
6. **Admin endpoints** - Create an admin user to test admin endpoints

---

## Common Issues

### Issue: "Not authorized to access this route"
**Solution:** Include Authorization header with Bearer token

### Issue: "Invalid UUID format"
**Solution:** Ensure you're using valid UUID strings

### Issue: "Vehicle not found"
**Solution:** Verify the vehicle ID exists and you have access to it

### Issue: "A vehicle with this license plate already exists"
**Solution:** Use a unique license plate number

---

## Next Steps

After testing these endpoints:
1. Test appointment booking (when implemented)
2. Test payment processing (when implemented)
3. Test notifications (when implemented)
4. Perform load testing
5. Test error scenarios

---

*Testing Guide Version: 1.0*
*Last Updated: October 30, 2025*
