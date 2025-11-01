# Town Car Backend - Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Mobile Applications                          │
│                    (iOS App / Android App)                          │
└────────────────────────────┬────────────────────────────────────────┘
                             │ HTTPS/REST API
                             │
┌────────────────────────────▼────────────────────────────────────────┐
│                          Load Balancer                               │
│                       (Nginx / AWS ALB)                             │
└────────────────────────────┬────────────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────────────┐
│                      Express.js Server                               │
│                   (Node.js 18+ Runtime)                             │
│                                                                      │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐       │
│  │   Middleware   │  │   Controllers  │  │    Services    │       │
│  │                │  │                │  │                │       │
│  │ - Auth        │  │ - Auth         │  │ - Auth        │       │
│  │ - Validation  │──│ - Users        │──│ - Users       │       │
│  │ - Error       │  │ - Vehicles     │  │ - Vehicles    │       │
│  │ - Rate Limit  │  │ - Services     │  │ - Services    │       │
│  │ - Logging     │  │ - Appointments │  │ - Appointments│       │
│  └────────────────┘  └────────────────┘  └────────────────┘       │
│                                                                      │
└────┬─────────────────┬─────────────────┬─────────────────┬─────────┘
     │                 │                 │                 │
     ▼                 ▼                 ▼                 ▼
┌─────────┐    ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Redis   │    │ PostgreSQL   │  │   Stripe     │  │   Firebase   │
│ Cache   │    │   Database   │  │   Payment    │  │     FCM      │
└─────────┘    └──────────────┘  └──────────────┘  └──────────────┘
                                          │                 │
                                          ▼                 ▼
                                  ┌──────────────┐  ┌──────────────┐
                                  │   Twilio     │  │  SendGrid    │
                                  │     SMS      │  │    Email     │
                                  └──────────────┘  └──────────────┘
```

## Application Layers

### 1. API Layer (Routes)
```
/api/v1/
├── /auth           → Authentication endpoints
├── /users          → User management
├── /vehicles       → Vehicle operations
├── /services       → Service catalog
├── /appointments   → Appointment booking
├── /payments       → Payment processing
└── /notifications  → Notification management
```

### 2. Controller Layer
```
Responsibilities:
- HTTP request/response handling
- Input validation coordination
- Response formatting
- Error propagation
```

### 3. Service Layer
```
Responsibilities:
- Business logic implementation
- Data transformation
- External service integration
- Transaction management
```

### 4. Data Access Layer (Prisma ORM)
```
Responsibilities:
- Database queries
- Data modeling
- Migrations
- Relationships management
```

## Request Flow

```
1. Mobile App sends HTTP request
   │
   ▼
2. Express receives request
   │
   ▼
3. Middleware chain:
   ├─ Rate Limiter (check request limits)
   ├─ Body Parser (parse JSON)
   ├─ CORS (validate origin)
   ├─ Authentication (verify JWT)
   ├─ Authorization (check permissions)
   └─ Validation (validate input)
   │
   ▼
4. Route matches endpoint
   │
   ▼
5. Controller receives request
   │
   ▼
6. Service performs business logic
   │
   ├─ Database operations (Prisma)
   ├─ External API calls (Stripe, etc.)
   └─ Cache operations (Redis)
   │
   ▼
7. Response formatted
   │
   ▼
8. Middleware (error handling, logging)
   │
   ▼
9. JSON response sent to client
```

## Authentication Flow

```
┌──────────────┐
│ User Login   │
└──────┬───────┘
       │
       ▼
┌─────────────────────────────┐
│ Validate Credentials        │
│ (email/phone + password)    │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│ Generate Tokens             │
│ - Access Token (7 days)     │
│ - Refresh Token (30 days)   │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│ Store Refresh Token in DB   │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│ Return Tokens to Client     │
└─────────────────────────────┘

┌──────────────────────────────┐
│ Protected Route Access       │
└──────┬───────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│ Extract Bearer Token         │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│ Verify JWT Signature         │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│ Check User Status (Active)   │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│ Attach User to Request       │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│ Proceed to Route Handler     │
└─────────────────────────────┘
```

## Database Schema Overview

```
┌──────────┐     ┌──────────────┐     ┌───────────────┐
│  User    │────▶│   Customer   │────▶│    Vehicle    │
│          │     │              │     │               │
│ - id     │     │ - userId     │     │ - customerId  │
│ - email  │     │ - notes      │     │ - make/model  │
│ - role   │     │ - emergency  │     │ - vin         │
└────┬─────┘     └──────────────┘     └───────┬───────┘
     │                                          │
     │                                          │
     ▼                                          ▼
┌──────────────┐                      ┌────────────────┐
│ Appointment  │◀─────────────────────│ ServiceHistory │
│              │                      │                │
│ - userId     │                      │ - vehicleId    │
│ - vehicleId  │                      │ - serviceId    │
│ - status     │                      │ - cost         │
└────┬─────────┘                      └────────────────┘
     │
     │
     ▼
┌──────────────┐     ┌──────────────┐
│   Payment    │     │   Service    │
│              │     │              │
│ - appointId  │     │ - name       │
│ - amount     │     │ - category   │
│ - status     │     │ - basePrice  │
└──────────────┘     └──────────────┘

┌──────────────┐     ┌──────────────┐
│ Notification │     │   Review     │
│              │     │              │
│ - userId     │     │ - appointId  │
│ - type       │     │ - rating     │
│ - status     │     │ - comment    │
└──────────────┘     └──────────────┘
```

## Security Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Security Layers                       │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Layer 1: Transport Security                            │
│  ├─ HTTPS/TLS encryption                                │
│  └─ Secure headers (Helmet)                             │
│                                                          │
│  Layer 2: Authentication                                │
│  ├─ JWT tokens                                          │
│  ├─ Refresh token rotation                              │
│  └─ Password hashing (bcrypt)                           │
│                                                          │
│  Layer 3: Authorization                                 │
│  ├─ Role-based access control                           │
│  └─ Resource-level permissions                          │
│                                                          │
│  Layer 4: Input Validation                              │
│  ├─ Joi schema validation                               │
│  └─ Sanitization                                        │
│                                                          │
│  Layer 5: Rate Limiting                                 │
│  ├─ API endpoint limits                                 │
│  └─ Authentication attempt limits                       │
│                                                          │
│  Layer 6: Error Handling                                │
│  ├─ No sensitive data exposure                          │
│  └─ Generic error messages                              │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Deployment Architecture

### Development
```
┌─────────────────────────────────────┐
│         Developer Machine            │
│                                      │
│  ┌───────────┐    ┌──────────────┐ │
│  │  Node.js  │────│  PostgreSQL  │ │
│  │  (nodemon)│    │  (local)     │ │
│  └───────────┘    └──────────────┘ │
│                                      │
└─────────────────────────────────────┘
```

### Docker Compose
```
┌─────────────────────────────────────────────┐
│              Docker Compose                  │
│                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │ Backend  │  │PostgreSQL│  │  Redis   │ │
│  │Container │──│Container │  │Container │ │
│  └──────────┘  └──────────┘  └──────────┘ │
│       │                                     │
│       └─────────┐                          │
│  ┌──────────────▼───┐                      │
│  │    pgAdmin       │                      │
│  │    Container     │                      │
│  └──────────────────┘                      │
└─────────────────────────────────────────────┘
```

### Production (Cloud)
```
┌─────────────────────────────────────────────────────────┐
│                    Cloud Provider                        │
│                 (AWS / GCP / Azure)                      │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Load Balancer / CDN                  │  │
│  └────────────────────┬─────────────────────────────┘  │
│                       │                                  │
│         ┌─────────────┼─────────────┐                   │
│         ▼             ▼             ▼                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │  Node.js │  │  Node.js │  │  Node.js │             │
│  │Instance 1│  │Instance 2│  │Instance 3│             │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘             │
│       │             │             │                      │
│       └─────────────┼─────────────┘                    │
│                     │                                    │
│         ┌───────────┼───────────┐                       │
│         ▼           ▼           ▼                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │PostgreSQL│  │  Redis   │  │   S3     │             │
│  │  (RDS)   │  │ElastiCache│ │(Storage) │             │
│  └──────────┘  └──────────┘  └──────────┘             │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Data Flow - Appointment Booking

```
1. Customer opens app
   │
   ▼
2. GET /api/v1/services
   → Returns available services
   │
   ▼
3. GET /api/v1/appointments/available-slots?date=2024-01-20
   → Returns available time slots
   │
   ▼
4. POST /api/v1/appointments
   {
     vehicleId: "uuid",
     services: ["service-id-1"],
     date: "2024-01-20",
     time: "10:00"
   }
   │
   ├─ Validate input
   ├─ Check vehicle ownership
   ├─ Check slot availability
   ├─ Calculate estimated cost
   ├─ Create appointment record
   ├─ Create appointment-service links
   ├─ Send confirmation notification
   │
   ▼
5. Response with appointment details
   │
   ▼
6. POST /api/v1/payments/create-intent
   → Stripe payment intent created
   │
   ▼
7. POST /api/v1/payments/confirm
   → Payment processed
   │
   ▼
8. Appointment status updated
   │
   ▼
9. Confirmation email/SMS sent
```

## Error Handling Flow

```
┌─────────────────┐
│ Error Occurs    │
└────────┬────────┘
         │
         ▼
┌─────────────────────────┐
│ Thrown or Passed to     │
│ asyncHandler/next()     │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│ Global Error Handler    │
│ (errorHandler.js)       │
└────────┬────────────────┘
         │
         ├─ Prisma Error?
         │  └─ Transform to friendly message
         │
         ├─ Validation Error?
         │  └─ Format validation details
         │
         ├─ JWT Error?
         │  └─ Return 401 Unauthorized
         │
         └─ Unknown Error?
            └─ Return 500 Internal Server
         │
         ▼
┌─────────────────────────┐
│ Log Error               │
│ (Winston)               │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│ Send Formatted Response │
│ {                       │
│   success: false,       │
│   message: "...",       │
│   errors: [...]         │
│ }                       │
└─────────────────────────┘
```

## Caching Strategy

```
┌──────────────────────────────────────┐
│           Cache Layers                │
├──────────────────────────────────────┤
│                                       │
│  Layer 1: Application Cache (Redis)  │
│  ├─ User sessions                    │
│  ├─ Frequently accessed data         │
│  └─ Rate limiting counters           │
│                                       │
│  Layer 2: Database Query Cache       │
│  ├─ Service catalog                  │
│  ├─ Available time slots             │
│  └─ Business settings                │
│                                       │
│  Layer 3: API Response Cache         │
│  ├─ Public endpoints                 │
│  └─ CDN for static assets            │
│                                       │
└──────────────────────────────────────┘
```

## Monitoring & Logging

```
┌────────────────────────────────────────┐
│          Application Logs               │
│                                         │
│  ┌──────────────────────────────────┐ │
│  │  Winston Logger                   │ │
│  │                                   │ │
│  │  Levels:                          │ │
│  │  - error.log (errors only)        │ │
│  │  - combined.log (all logs)        │ │
│  │  - console (development)          │ │
│  └──────────────────────────────────┘ │
│                                         │
│  ┌──────────────────────────────────┐ │
│  │  HTTP Request Logging             │ │
│  │  (Morgan)                         │ │
│  └──────────────────────────────────┘ │
│                                         │
│  ┌──────────────────────────────────┐ │
│  │  Database Logs                    │ │
│  │  (Prisma)                         │ │
│  └──────────────────────────────────┘ │
│                                         │
└────────────────────────────────────────┘
```

## Scalability Considerations

### Horizontal Scaling
```
- Stateless application design
- JWT tokens (no server-side sessions)
- Database connection pooling
- Redis for shared state
- Load balancer distribution
```

### Vertical Scaling
```
- Optimized database queries
- Connection pooling
- Async operations
- Efficient algorithms
```

### Database Scaling
```
- Read replicas for queries
- Write master for updates
- Index optimization
- Query optimization
- Caching frequently accessed data
```

## Performance Optimizations

```
1. Database Level:
   - Indexes on frequently queried fields
   - Connection pooling
   - Query optimization
   - Pagination for large datasets

2. Application Level:
   - Async/await for non-blocking operations
   - Redis caching
   - Response compression
   - Efficient data serialization

3. Network Level:
   - CDN for static assets
   - HTTP/2
   - Gzip compression
   - Keep-alive connections
```

## Backup & Recovery

```
┌────────────────────────────────────┐
│        Backup Strategy             │
├────────────────────────────────────┤
│                                    │
│  Database:                         │
│  ├─ Daily automated backups        │
│  ├─ Point-in-time recovery         │
│  ├─ Replication to standby         │
│  └─ 30-day retention               │
│                                    │
│  Application:                      │
│  ├─ Version control (Git)          │
│  ├─ Docker images                  │
│  └─ Configuration backups          │
│                                    │
│  Files:                            │
│  ├─ S3 versioning                  │
│  └─ Cross-region replication       │
│                                    │
└────────────────────────────────────┘
```

---

**This architecture is designed to be:**
- ✅ Scalable
- ✅ Maintainable
- ✅ Secure
- ✅ Performant
- ✅ Observable
- ✅ Resilient
