# Appointments Module Documentation

## Overview

The Appointments module handles the complete lifecycle of service appointments in the Town Car application, from booking to completion. It includes availability checking, appointment management, staff assignment, and service history tracking.

## Table of Contents

1. [Architecture](#architecture)
2. [Appointment Booking Flow](#appointment-booking-flow)
3. [Status Lifecycle](#status-lifecycle)
4. [Availability Algorithm](#availability-algorithm)
5. [Business Rules](#business-rules)
6. [API Endpoints](#api-endpoints)
7. [Notification Triggers](#notification-triggers)
8. [Integration Points](#integration-points)
9. [Testing Guide](#testing-guide)

---

## Architecture

### Components

```
src/
├── services/appointments/
│   └── appointmentService.js      # Business logic layer
├── controllers/
│   └── appointmentController.js   # Request handling layer
├── validators/
│   └── appointmentValidator.js    # Input validation schemas
└── routes/
    └── appointments.js            # Route definitions
```

### Database Models

**Primary Model: Appointment**
- appointmentNumber (unique, format: APPT-YYYYMMDD-XXXX)
- customerId (User reference)
- vehicleId (Vehicle reference)
- staffId (Staff reference, optional)
- scheduledAt (DateTime)
- status (PENDING, CONFIRMED, IN_PROGRESS, COMPLETED, CANCELLED)
- estimatedCost/actualCost (Decimal)
- estimatedDuration/actualDuration (Integer, minutes)
- notes (customer-facing)
- internalNotes (staff-only)
- cancellationReason
- reminderSent (Boolean)

**Related Models:**
- AppointmentService (junction table with pricing)
- ServiceHistory (created on completion)
- Payment (linked to appointment)
- Review (linked to appointment)

---

## Appointment Booking Flow

### Customer Journey

```
1. Customer selects vehicle
   ↓
2. Customer selects service(s)
   ↓
3. System calculates estimated duration
   ↓
4. Customer checks availability
   ↓
5. System displays available time slots
   ↓
6. Customer selects preferred slot
   ↓
7. System validates availability
   ↓
8. Appointment created (PENDING status)
   ↓
9. Confirmation notification sent
   ↓
10. Staff confirms appointment (CONFIRMED status)
```

### Staff Journey

```
1. View all appointments (dashboard/calendar)
   ↓
2. Review appointment details
   ↓
3. Confirm appointment
   ↓
4. Assign staff member
   ↓
5. Update status to IN_PROGRESS
   ↓
6. Add mechanic notes during service
   ↓
7. Complete appointment with details
   ↓
8. Service history automatically created
```

---

## Status Lifecycle

### State Diagram

```
         ┌─────────┐
         │ PENDING │
         └────┬────┘
              │
      ┌───────┴───────┐
      ▼               ▼
┌───────────┐   ┌──────────┐
│ CONFIRMED │   │CANCELLED │
└─────┬─────┘   └──────────┘
      │
      ▼
┌─────────────┐
│ IN_PROGRESS │
└──────┬──────┘
       │
   ┌───┴────┐
   ▼        ▼
┌───────┐  ┌──────────┐
│COMPLETE│  │CANCELLED │
└────────┘  └──────────┘
```

### Valid Status Transitions

| From | To | Who Can Transition |
|------|----|--------------------|
| PENDING | CONFIRMED | Staff/Admin/Manager |
| PENDING | CANCELLED | Customer/Staff/Admin |
| CONFIRMED | IN_PROGRESS | Staff/Admin/Manager |
| CONFIRMED | CANCELLED | Customer/Staff/Admin |
| IN_PROGRESS | COMPLETED | Staff/Admin/Manager |
| IN_PROGRESS | CANCELLED | Staff/Admin/Manager |
| COMPLETED | - | Cannot transition |
| CANCELLED | - | Cannot transition |

### Status Descriptions

- **PENDING**: Initial state when appointment is created. Awaiting staff confirmation.
- **CONFIRMED**: Staff has reviewed and confirmed the appointment.
- **IN_PROGRESS**: Vehicle is currently being serviced.
- **COMPLETED**: All services finished, payment processed, service history created.
- **CANCELLED**: Appointment was cancelled by customer or staff.
- **NO_SHOW**: Customer didn't show up (manual staff action).

---

## Availability Algorithm

### Business Hours

- **Operating Hours**: 9:00 AM - 6:00 PM (Monday - Saturday)
- **Closed**: Sunday
- **Slot Buffer**: 15 minutes between appointments

### Algorithm Flow

```javascript
1. Input: date, duration
2. Validate: date >= today
3. Set business hours: 9 AM - 6 PM
4. Query existing appointments for date
5. Calculate blocked slots:
   - For each appointment:
     - duration = sum of all service durations
     - block = appointment time + duration + 15min buffer
6. Generate candidate slots:
   - Start at 9 AM
   - Create slots every (duration + buffer) minutes
   - Until 6 PM
7. Filter available slots:
   - Not overlapping with blocked slots
   - Not in the past (if today)
   - End time within business hours
8. Return available slots
```

### Example

**Scenario**: Check availability for 60-minute service on Oct 30, 2025

**Existing Appointments**:
- 10:00 AM - 11:00 AM (Oil Change, 60 min)
- 2:00 PM - 3:30 PM (Brake Service, 90 min)

**Available Slots**:
- 9:00 AM - 10:00 AM ✓
- 11:15 AM - 12:15 PM ✓ (includes 15min buffer)
- 12:30 PM - 1:30 PM ✓
- 3:45 PM - 4:45 PM ✓ (includes 15min buffer)
- 5:00 PM - 6:00 PM ✓

---

## Business Rules

### Appointment Creation

1. **Vehicle Ownership**: Customer can only book for their own vehicles
2. **Service Selection**: Minimum 1 service required
3. **Future Booking**: Cannot book in the past
4. **Availability**: Selected slot must be available
5. **Cost Calculation**: Sum of all service base prices
6. **Duration Calculation**: Sum of all service durations
7. **Appointment Number**: Auto-generated (APPT-YYYYMMDD-XXXX)

### Appointment Updates

1. **Reschedule Window**: Can reschedule until 2 hours before appointment
2. **Status Restriction**: Cannot update COMPLETED or CANCELLED appointments
3. **Ownership**: Only owner can reschedule (or staff)
4. **Availability Check**: New time must be available

### Appointment Cancellation

1. **Cancellation Allowed**: PENDING, CONFIRMED, IN_PROGRESS
2. **Cannot Cancel**: COMPLETED appointments
3. **Refund Policy**: If payment made, refund is processed
4. **Notification**: Customer and staff notified

### Appointment Completion

1. **Status Requirement**: Must be IN_PROGRESS or CONFIRMED
2. **Staff Assignment**: Staff must be assigned or performing completion
3. **Service History**: Automatically created for all services
4. **Mileage Update**: Vehicle mileage updated if provided
5. **Actual Cost**: Stored separately from estimate
6. **Review Request**: Automatically triggered

---

## API Endpoints

### Customer Endpoints

#### 1. Get My Appointments
```http
GET /api/v1/appointments/my-appointments
```

**Query Parameters**:
- `page` (optional): Page number, default 1
- `limit` (optional): Items per page, default 10
- `status` (optional): Filter by status
- `startDate` (optional): Filter from date
- `endDate` (optional): Filter to date

**Response**:
```json
{
  "success": true,
  "message": "Your appointments retrieved successfully",
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 50,
    "itemsPerPage": 10
  }
}
```

#### 2. Check Availability
```http
GET /api/v1/appointments/available-slots?date=2025-10-30&duration=60
```

**Response**:
```json
{
  "success": true,
  "data": {
    "date": "2025-10-30",
    "businessHours": {
      "start": "09:00",
      "end": "18:00"
    },
    "availableSlots": [
      {
        "start": "2025-10-30T09:00:00.000Z",
        "end": "2025-10-30T10:00:00.000Z",
        "available": true
      },
      ...
    ],
    "totalSlots": 8
  }
}
```

#### 3. Create Appointment
```http
POST /api/v1/appointments
Content-Type: application/json

{
  "vehicleId": "uuid",
  "serviceIds": ["uuid1", "uuid2"],
  "scheduledAt": "2025-10-30T10:00:00.000Z",
  "notes": "Please check brakes",
  "reminderPreference": "PUSH"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Appointment created successfully",
  "data": {
    "appointment": {
      "id": "uuid",
      "appointmentNumber": "APPT-20251030-0001",
      "status": "PENDING",
      "scheduledAt": "2025-10-30T10:00:00.000Z",
      "estimatedCost": 150.00,
      "estimatedDuration": 90,
      "vehicle": {...},
      "services": [...],
      ...
    }
  }
}
```

#### 4. Update Appointment (Reschedule)
```http
PUT /api/v1/appointments/:id
Content-Type: application/json

{
  "scheduledAt": "2025-10-31T14:00:00.000Z",
  "notes": "Updated notes"
}
```

#### 5. Cancel Appointment
```http
PUT /api/v1/appointments/:id/cancel
Content-Type: application/json

{
  "reason": "Schedule conflict"
}
```

#### 6. Get Appointment Details
```http
GET /api/v1/appointments/:id
```

### Staff Endpoints

#### 7. Get All Appointments
```http
GET /api/v1/appointments?page=1&status=PENDING&staffId=uuid
```

**Query Parameters**:
- `page`, `limit`: Pagination
- `status`: Filter by status
- `staffId`: Filter by assigned staff
- `customerId`: Filter by customer
- `startDate`, `endDate`: Date range
- `search`: Search by appointment number

#### 8. Update Status
```http
PUT /api/v1/appointments/:id/status
Content-Type: application/json

{
  "status": "CONFIRMED",
  "notes": "Confirmed with customer"
}
```

#### 9. Assign Staff
```http
PUT /api/v1/appointments/:id/assign-staff
Content-Type: application/json

{
  "staffUserId": "uuid"
}
```

#### 10. Add Mechanic Notes
```http
POST /api/v1/appointments/:id/notes
Content-Type: application/json

{
  "notes": "Found additional brake pad wear"
}
```

#### 11. Complete Appointment
```http
POST /api/v1/appointments/:id/complete
Content-Type: application/json

{
  "actualCost": 175.00,
  "notes": "All services completed",
  "mileage": 45000
}
```

**Side Effects**:
- Status set to COMPLETED
- Service history records created
- Vehicle mileage updated
- Completion notification sent
- Review request triggered

#### 12. Get Appointments by Date
```http
GET /api/v1/appointments/date/2025-10-30
```

**Response**: List of appointments for calendar view

---

## Notification Triggers

### Automatic Notifications

| Event | Recipient | Type | Timing |
|-------|-----------|------|--------|
| Appointment Created | Customer | APPOINTMENT_CONFIRMED | Immediate |
| Appointment Confirmed | Customer | APPOINTMENT_CONFIRMED | When staff confirms |
| Appointment Rescheduled | Customer, Staff | APPOINTMENT_CONFIRMED | Immediate |
| Appointment Cancelled | Customer, Staff | APPOINTMENT_CANCELLED | Immediate |
| Status Updated | Customer | General | On status change |
| Staff Assigned | Staff | General | On assignment |
| Appointment Reminder | Customer | APPOINTMENT_REMINDER | 24 hours before |
| Appointment Reminder | Customer | APPOINTMENT_REMINDER | 2 hours before |
| Service Completed | Customer | SERVICE_COMPLETED | On completion |
| Review Request | Customer | General | After completion |

### Notification Channels

- **PUSH**: Mobile push notification (default)
- **EMAIL**: Email notification
- **SMS**: Text message
- **NONE**: No notifications

---

## Integration Points

### With Vehicle Service

```javascript
// Verify vehicle ownership
const vehicle = await vehicleService.getVehicleById(vehicleId, userId, 'CUSTOMER');

// Update vehicle mileage on completion
await vehicleService.updateMileage(vehicleId, userId, 'STAFF', mileage);
```

### With Service Service

```javascript
// Get service details and pricing
const services = await prisma.service.findMany({
  where: { id: { in: serviceIds } }
});

// Calculate total cost
const estimatedCost = services.reduce((sum, s) => sum + s.basePrice, 0);
```

### With Notification Service

```javascript
// Send appointment confirmation
await notificationService.sendAppointmentConfirmation(userId, appointment);

// Send status update
await notificationService.sendStatusUpdate(customerId, appointment);

// Request review
await notificationService.requestReview(customerId, appointmentId);
```

### With Payment Service

```javascript
// Process refund on cancellation
if (appointment.payments.some(p => p.status === 'COMPLETED')) {
  await paymentService.processRefund(appointmentId);
}
```

### With Service History

```javascript
// Create history records on completion
await tx.serviceHistory.create({
  data: {
    vehicleId: appointment.vehicleId,
    serviceId: service.id,
    appointmentId: appointment.id,
    servicedAt: new Date(),
    mileageAtService: currentMileage,
    cost: service.totalPrice,
    performedBy: staffName,
    notes: notes
  }
});
```

---

## Testing Guide

### Prerequisites

1. **Create Test Users**:
   - Customer account with JWT token
   - Staff account with JWT token
   - Admin account with JWT token

2. **Create Test Data**:
   - Vehicle registered to customer
   - Active services in database

### Test Scenarios

#### Scenario 1: Complete Booking Flow

```bash
# 1. Check availability
curl -X GET "http://localhost:5000/api/v1/appointments/available-slots?date=2025-10-30T00:00:00.000Z&duration=60" \
  -H "Authorization: Bearer CUSTOMER_TOKEN"

# 2. Create appointment
curl -X POST http://localhost:5000/api/v1/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CUSTOMER_TOKEN" \
  -d '{
    "vehicleId": "VEHICLE_UUID",
    "serviceIds": ["SERVICE_UUID_1"],
    "scheduledAt": "2025-10-30T10:00:00.000Z",
    "notes": "Test appointment"
  }'

# 3. Get appointment details
curl -X GET http://localhost:5000/api/v1/appointments/APPOINTMENT_ID \
  -H "Authorization: Bearer CUSTOMER_TOKEN"

# 4. View my appointments
curl -X GET "http://localhost:5000/api/v1/appointments/my-appointments?page=1" \
  -H "Authorization: Bearer CUSTOMER_TOKEN"
```

#### Scenario 2: Staff Management

```bash
# 1. View all appointments (Staff)
curl -X GET "http://localhost:5000/api/v1/appointments?status=PENDING" \
  -H "Authorization: Bearer STAFF_TOKEN"

# 2. Confirm appointment
curl -X PUT http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer STAFF_TOKEN" \
  -d '{"status": "CONFIRMED", "notes": "Confirmed"}'

# 3. Assign staff
curl -X PUT http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/assign-staff \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{"staffUserId": "STAFF_USER_UUID"}'

# 4. Start service
curl -X PUT http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer STAFF_TOKEN" \
  -d '{"status": "IN_PROGRESS"}'

# 5. Add notes
curl -X POST http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer STAFF_TOKEN" \
  -d '{"notes": "Found brake pad wear, recommended replacement"}'

# 6. Complete appointment
curl -X POST http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/complete \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer STAFF_TOKEN" \
  -d '{
    "actualCost": 175.00,
    "notes": "All services completed successfully",
    "mileage": 45000
  }'
```

#### Scenario 3: Rescheduling

```bash
# Customer reschedules
curl -X PUT http://localhost:5000/api/v1/appointments/APPOINTMENT_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CUSTOMER_TOKEN" \
  -d '{
    "scheduledAt": "2025-10-31T14:00:00.000Z",
    "notes": "Changed time due to conflict"
  }'
```

#### Scenario 4: Cancellation

```bash
# Customer cancels
curl -X PUT http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/cancel \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CUSTOMER_TOKEN" \
  -d '{"reason": "Emergency came up"}'
```

#### Scenario 5: Calendar View

```bash
# Staff views appointments for specific date
curl -X GET http://localhost:5000/api/v1/appointments/date/2025-10-30 \
  -H "Authorization: Bearer STAFF_TOKEN"
```

### Expected Behaviors

#### Error Cases to Test

1. **Invalid Time Slot**:
   - Book appointment in the past → 400 error
   - Book appointment outside business hours → 409 error
   - Book already taken slot → 409 error

2. **Unauthorized Access**:
   - Customer tries to view another customer's appointment → 403 error
   - Customer tries to assign staff → 403 error
   - Access without token → 401 error

3. **Invalid Status Transitions**:
   - COMPLETED → CONFIRMED → 400 error
   - CANCELLED → IN_PROGRESS → 400 error

4. **Business Rule Violations**:
   - Book appointment for another user's vehicle → 403 error
   - Update completed appointment → 400 error
   - Cancel completed appointment → 400 error

---

## Performance Considerations

### Database Indexes

Ensure these indexes exist (already in Prisma schema):
- `appointments.customerId`
- `appointments.vehicleId`
- `appointments.staffId`
- `appointments.scheduledAt`
- `appointments.status`
- `appointments.appointmentNumber`

### Query Optimization

1. **Pagination**: All list endpoints use pagination to limit results
2. **Selective Includes**: Only include relations when needed
3. **Date Queries**: Use indexed `scheduledAt` field
4. **Soft Deletes**: Always filter `deletedAt: null`

### Caching Opportunities

1. **Available Slots**: Cache for 5 minutes per date
2. **Service Pricing**: Cache service prices
3. **Business Hours**: Cache configuration

---

## Future Enhancements

1. **Recurring Appointments**: Monthly maintenance schedules
2. **Appointment Packages**: Bundle multiple services
3. **Dynamic Pricing**: Peak hours, discounts
4. **Wait List**: Notify when slot becomes available
5. **Multi-Vehicle Appointments**: Service multiple vehicles at once
6. **Mobile Check-in**: QR code check-in system
7. **Video Inspection**: Share inspection videos with customers
8. **Estimated Completion Time**: Real-time updates
9. **Customer Preferences**: Remember preferred staff, time slots
10. **Smart Scheduling**: ML-based slot recommendations

---

## Troubleshooting

### Common Issues

**Issue**: Availability shows no slots
- **Check**: Business hours configuration
- **Check**: Existing appointments blocking all slots
- **Solution**: Verify date is not Sunday or holiday

**Issue**: Appointment creation fails with "slot not available"
- **Check**: Another appointment was just created
- **Solution**: Refresh availability and select new slot

**Issue**: Cannot update appointment status
- **Check**: Current status and desired status
- **Solution**: Verify status transition is valid

**Issue**: Service history not created on completion
- **Check**: Transaction failed
- **Solution**: Check logs, may need manual creation

---

## Contact & Support

For technical questions or issues:
- Backend Team Lead: [Contact Info]
- API Documentation: `/api/v1/docs`
- Support: support@towncar.com

---

**Last Updated**: October 30, 2025
**Version**: 1.0.0
**Module Status**: Production Ready
