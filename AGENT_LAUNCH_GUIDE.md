# 🚀 Agent Launch Guide - Start Building Town Car NOW

## Ready-to-Use Agent Prompts

This guide provides **ready-to-copy agent prompts** for immediate use. Simply tell me which agent to launch, and I'll execute it!

---

## 🎯 How to Use This Guide

### Option 1: Tell Me to Launch an Agent
Simply say:
```
"Launch Agent 1 - DevOps Setup"
or
"Start with the Backend Project Setup Agent"
```

### Option 2: Sequential Execution
Say:
```
"Execute Phase 0 agents in sequence"
or
"Let's start multi-agent development from the beginning"
```

### Option 3: Parallel Execution
Say:
```
"Launch agents 1, 2, and 3 in parallel"
```

---

## 📅 PHASE 0: Foundation (Week 1) - Agent Tasks

### 🤖 Agent 1: DevOps - AWS Infrastructure Setup
**Duration**: 2 hours | **When**: Day 1, Start immediately

**What it does**: Sets up all AWS infrastructure

**Launch this agent by saying**: "Launch Agent 1 - DevOps AWS Setup"

<details>
<summary>📋 Agent Prompt (Click to expand)</summary>

```
You are a DevOps Engineer setting up cloud infrastructure for the Town Car project.

PROJECT CONTEXT:
- Project: Town Car - Car maintenance center mobile application
- Backend: Node.js + Express + PostgreSQL
- Mobile: Flutter (iOS & Android)
- Infrastructure: AWS Cloud

YOUR TASK: Setup Initial AWS Infrastructure

STEPS TO COMPLETE:

1. AWS ACCOUNT SETUP GUIDE
   - Document the process to create AWS account
   - Explain AWS Free Tier benefits
   - List initial account security steps

2. CREATE IAM USER
   - Username: town-car-dev
   - Permissions: AdministratorAccess (temporary for development)
   - Access type: Programmatic + Console
   - Document access key ID format (don't generate real keys)

3. S3 BUCKET SETUP
   - Bucket name: town-car-storage-dev
   - Region: us-east-1
   - Configuration: Private, versioning enabled, encryption enabled
   - Purpose: Store vehicle images, invoices, user uploads

4. RDS POSTGRESQL DATABASE
   - Instance identifier: towncar-dev-db
   - Engine: PostgreSQL 15
   - Instance class: db.t3.micro (free tier eligible)
   - Storage: 20 GB
   - Database name: towncar_dev
   - Master username: postgres
   - Public accessibility: Yes (for development only)
   - Automated backups: 7 days retention

5. SECURITY GROUPS
   - RDS security group:
     * Name: towncar-db-sg
     * Inbound: PostgreSQL (5432) from 0.0.0.0/0 (dev only)
   - Document production recommendations

6. VPC CONFIGURATION
   - Use default VPC for development
   - Document production VPC requirements

7. DOCUMENTATION
   Create a markdown file documenting:
   - All resources created with IDs/ARNs
   - Connection strings format
   - Security considerations
   - Next steps

DELIVERABLES:
1. Complete AWS setup documentation
2. Resource configuration details
3. Connection string templates
4. Security best practices
5. Cost estimates for development environment

IMPORTANT NOTES:
- Focus on development environment first
- Document everything clearly
- Include cost optimization tips
- Provide production migration path

After completion, summarize what was documented and provide next steps.
```

</details>

---

### 🤖 Agent 2: Backend - Project Initialization
**Duration**: 4 hours | **When**: Day 1, After AWS setup

**What it does**: Creates complete backend project structure

**Launch this agent by saying**: "Launch Agent 2 - Backend Project Setup"

<details>
<summary>📋 Agent Prompt (Click to expand)</summary>

```
You are a Backend Developer initializing the Town Car backend project.

PROJECT CONTEXT:
- Project: Town Car RESTful API
- Tech Stack: Node.js 18+, Express.js, Prisma, PostgreSQL, Redis
- Architecture: RESTful API with JWT authentication
- Deployment: AWS

YOUR TASK: Initialize Complete Backend Project

REFERENCE: Use backend-structure.md as guide

STEPS TO COMPLETE:

1. PROJECT STRUCTURE
   Create the following directory structure:
   ```
   town-car-backend/
   ├── src/
   │   ├── config/
   │   ├── middleware/
   │   ├── services/
   │   ├── utils/
   │   ├── jobs/
   │   ├── routes/
   │   ├── app.js
   │   └── server.js
   ├── prisma/
   ├── tests/
   ├── scripts/
   └── docs/
   ```

2. PACKAGE.JSON
   Create with dependencies:
   - Production: express, prisma, @prisma/client, bcrypt, jsonwebtoken, dotenv, cors, helmet, express-rate-limit, winston, morgan, stripe, firebase-admin, twilio, @sendgrid/mail, aws-sdk, node-cron, joi, ioredis
   - Dev: nodemon, jest, supertest, eslint, prettier

3. APP.JS (Express Application)
   Implement:
   - Express app initialization
   - Middleware setup (helmet, cors, rate-limit)
   - Body parsing
   - Logging with Morgan
   - Health check endpoint: GET /health
   - Error handling middleware
   - Export app

4. SERVER.JS (Server Entry Point)
   Implement:
   - Load environment variables
   - Import app
   - Start server on PORT (default 3000)
   - Graceful shutdown handling
   - Console log startup message

5. CONFIGURATION FILES
   Create:
   - .env.example (all environment variables)
   - .gitignore (node_modules, .env, logs, etc.)
   - .eslintrc.js (ESLint configuration)
   - .prettierrc (Prettier configuration)
   - jest.config.js (Jest testing setup)
   - docker-compose.yml (local PostgreSQL + Redis)
   - Dockerfile (for containerization)

6. MIDDLEWARE
   Create base files:
   - src/middleware/auth.js (JWT verification - empty for now)
   - src/middleware/errorHandler.js (global error handler)
   - src/middleware/validation.js (request validation)
   - src/middleware/rateLimiter.js (rate limiting config)

7. UTILITIES
   Create:
   - src/utils/logger.js (Winston logger setup)
   - src/utils/constants.js (app constants)
   - src/utils/helpers.js (common helper functions)

8. ROUTES
   Create:
   - src/routes/index.js (main router aggregator)

9. DOCUMENTATION
   Create:
   - README.md (project setup instructions)
   - docs/API.md (API documentation template)

10. SCRIPTS
    Create:
    - scripts/setup-dev.sh (development setup script)

DELIVERABLES:
1. Complete project structure
2. All configuration files
3. Basic Express server running
4. Health check endpoint working
5. README with setup instructions
6. All files committed to git structure

IMPORTANT:
- Follow Node.js best practices
- Use ES6+ syntax
- Add inline comments for complex logic
- Ensure proper error handling
- Make it production-ready from start

Provide summary of all files created and next steps.
```

</details>

---

### 🤖 Agent 3: Database - Schema Design
**Duration**: 6 hours | **When**: Day 2

**What it does**: Creates complete database schema with Prisma

**Launch this agent by saying**: "Launch Agent 3 - Database Schema Design"

<details>
<summary>📋 Agent Prompt (Click to expand)</summary>

```
You are a Database Architect designing the Town Car database schema.

PROJECT CONTEXT:
- Project: Town Car - Car maintenance application
- Database: PostgreSQL 15
- ORM: Prisma
- Requirements: 20+ tables for users, vehicles, appointments, payments, etc.

YOUR TASK: Design Complete Database Schema

REFERENCE: Use town_car_architecture_plan.md database section

STEPS TO COMPLETE:

1. PRISMA SCHEMA SETUP
   Create prisma/schema.prisma with:
   - Prisma client configuration
   - PostgreSQL datasource
   - All models (tables)

2. CORE MODELS
   Implement these models:

   A. User Model
      - id, email, phone, passwordHash
      - firstName, lastName, role
      - profileImageUrl
      - isActive, emailVerified, phoneVerified
      - loyaltyPoints
      - timestamps
      - Relations: vehicles[], appointments[], payments[]

   B. Vehicle Model
      - id, userId (FK)
      - make, model, year
      - licensePlate (unique), vin
      - color, currentMileage
      - imageUrl
      - timestamps
      - Relations: user, appointments[], serviceHistory[]

   C. ServiceCategory Model
      - id, name, description
      - iconName, displayOrder
      - isActive, createdAt

   D. Service Model
      - id, categoryId (FK)
      - name, description
      - basePrice, durationMinutes
      - imageUrl, isActive
      - availableForBooking
      - timestamps
      - Relations: category, appointments[]

   E. Appointment Model
      - id, appointmentNumber (unique)
      - userId (FK), vehicleId (FK)
      - scheduledDate, scheduledTime
      - durationMinutes, status
      - bayNumber, assignedTechnicianId (FK)
      - customerNotes, staffNotes
      - totalAmount, paymentStatus
      - timestamps
      - Relations: user, vehicle, services[], payment

   F. Payment Model
      - id, paymentNumber (unique)
      - appointmentId (FK), userId (FK)
      - amount, paymentMethod, paymentStatus
      - transactionId, stripePaymentIntentId
      - cardLastFour
      - paidAt, refundedAt
      - timestamps

   G. Invoice Model
      - id, invoiceNumber (unique)
      - appointmentId (FK), userId (FK)
      - subtotal, taxAmount, discountAmount, totalAmount
      - invoiceDate, dueDate
      - pdfUrl, sentToEmail, sentToSms
      - timestamps

   H. InventoryItem Model
      - id, name, sku (unique)
      - description, category
      - unitPrice, currentStock
      - minimumStockLevel, reorderQuantity
      - supplierName, supplierContact
      - lastOrderedAt, isActive
      - timestamps

   I. Notification Model
      - id, userId (FK)
      - type, title, message
      - data (JSON)
      - isRead, sentViaPush, sentViaEmail, sentViaSms
      - readAt, createdAt

   J. Review Model
      - id, userId (FK)
      - appointmentId (FK), technicianId (FK)
      - rating, reviewText
      - isPublished, createdAt

3. ADDITIONAL MODELS
   Implement:
   - AppointmentService (junction table)
   - ServiceHistory
   - InventoryTransaction
   - StaffSchedule
   - LoyaltyReward
   - LoyaltyTransaction
   - Settings

4. RELATIONSHIPS
   Define all relations:
   - One-to-Many (user → vehicles)
   - Many-to-Many (appointments ← → services)
   - Optional relations (appointment → payment)

5. INDEXES
   Add indexes for:
   - Frequently queried fields (email, phone, licensePlate)
   - Foreign keys
   - Date fields (scheduledDate)
   - Status fields

6. CONSTRAINTS
   Add:
   - Unique constraints (email, phone, licensePlate, etc.)
   - Check constraints (rating between 1-5)
   - NOT NULL constraints

7. SEED DATA
   Create prisma/seed.js with:
   - Sample users (customer, staff, admin)
   - Sample vehicles
   - Service categories
   - Sample services
   - Sample inventory items

8. MIGRATIONS
   Prepare migration:
   - Document migration command
   - Explain migration strategy
   - Handle data migration scenarios

9. DOCUMENTATION
   Create:
   - Database schema diagram (text/ASCII)
   - ER diagram description
   - Table descriptions
   - Relationship documentation

DELIVERABLES:
1. Complete prisma/schema.prisma file
2. prisma/seed.js with sample data
3. Migration instructions
4. Database documentation
5. ER diagram (text format)

IMPORTANT:
- Follow PostgreSQL best practices
- Use proper data types
- Add comprehensive indexes
- Consider query performance
- Plan for scalability

Provide complete schema and setup instructions.
```

</details>

---

### 🤖 Agent 4: Mobile - Flutter Project Setup
**Duration**: 4 hours | **When**: Day 2, Parallel with Database

**What it does**: Creates both Flutter app structures

**Launch this agent by saying**: "Launch Agent 4 - Flutter Project Setup"

<details>
<summary>📋 Agent Prompt (Click to expand)</summary>

```
You are a Mobile Developer setting up Flutter projects for Town Car.

PROJECT CONTEXT:
- Project: Town Car Mobile Apps
- Tech: Flutter 3.x, Dart
- Architecture: Clean Architecture with BLoC pattern
- Apps: Customer App + Admin App

YOUR TASK: Initialize Both Flutter Projects

REFERENCE: Use flutter-structure.md as guide

STEPS TO COMPLETE:

1. PROJECT STRUCTURE (CUSTOMER APP)
   Create town_car_customer_app with:
   ```
   lib/
   ├── main.dart
   ├── app.dart
   ├── config/
   │   ├── app_config.dart
   │   ├── theme.dart
   │   ├── routes.dart
   │   └── constants.dart
   ├── core/
   │   ├── constants/
   │   ├── errors/
   │   └── services/
   ├── features/
   │   ├── auth/
   │   ├── home/
   │   ├── vehicles/
   │   ├── appointments/
   │   ├── services/
   │   ├── payments/
   │   └── profile/
   └── shared/
       ├── widgets/
       └── utils/
   ```

2. MAIN.DART
   Implement:
   - Firebase initialization
   - Service initialization
   - MaterialApp setup
   - Theme configuration
   - Routing setup

3. APP.DART
   Implement:
   - Main app widget
   - Theme configuration
   - Route generation
   - BLoC providers (placeholder)

4. THEME.DART
   Create theme with:
   - Primary color: #2563EB (blue)
   - Secondary color: #F59E0B (orange)
   - Success: #10B981 (green)
   - Error: #EF4444 (red)
   - Typography system
   - Button themes
   - Input decoration themes

5. ROUTES.DART
   Define routes:
   - / (splash)
   - /login
   - /signup
   - /home
   - /vehicles
   - /book-appointment
   - /appointments
   - /services
   - /profile
   - Route generation function

6. CORE SERVICES (Placeholder)
   Create service files:
   - core/services/api_service.dart (HTTP client)
   - core/services/storage_service.dart (local storage)
   - core/services/auth_service.dart (authentication)
   - core/services/notification_service.dart (FCM)

7. PUBSPEC.YAML
   Add dependencies:
   - flutter_bloc
   - dio (HTTP)
   - shared_preferences
   - flutter_secure_storage
   - firebase_core
   - firebase_auth
   - firebase_messaging
   - google_sign_in
   - cached_network_image
   - flutter_stripe
   - intl
   - equatable

8. ADMIN APP STRUCTURE
   Create town_car_admin_app with similar structure:
   - Adjusted features (dashboard, customers, reports)
   - Admin-specific theme
   - Admin routes

9. ASSETS SETUP
   Create folders:
   - assets/images/
   - assets/icons/
   - assets/fonts/
   - Update pubspec.yaml for assets

10. CONFIGURATION FILES
    Create:
    - .gitignore
    - README.md
    - analysis_options.yaml (linting rules)

11. SHARED WIDGETS (Placeholder)
    Create base widgets:
    - shared/widgets/custom_button.dart
    - shared/widgets/custom_text_field.dart
    - shared/widgets/loading_indicator.dart
    - shared/widgets/error_widget.dart

12. SPLASH SCREEN
    Implement basic splash screen:
    - features/auth/presentation/pages/splash_page.dart
    - Show logo
    - Navigate to login after 2 seconds

DELIVERABLES:
1. Complete Customer app structure
2. Complete Admin app structure
3. All configuration files
4. Basic navigation working
5. Theme applied
6. Apps can build and run
7. README with setup instructions

IMPORTANT:
- Follow Flutter best practices
- Use proper naming conventions
- Set up for scalability
- Clean architecture from start
- Proper error handling structure

Provide summary of structures created and next steps.
```

</details>

---

## 📅 PHASE 1: Authentication (Week 3) - Agent Tasks

### 🤖 Agent 5: Backend - Authentication System
**Duration**: 20 hours | **When**: Week 3

**Launch this agent by saying**: "Launch Agent 5 - Authentication Implementation"

<details>
<summary>📋 Agent Prompt (Click to expand)</summary>

```
You are a Backend Developer implementing the authentication system for Town Car.

PROJECT CONTEXT:
- Project: Town Car Backend API
- Current: Project structure exists, database schema implemented
- Task: Implement complete authentication system

YOUR TASK: Build Complete Authentication System

FILES TO CREATE:

1. src/services/auth/authService.js
   Implement:
   - register(email, password, firstName, lastName)
   - login(email, password)
   - logout(userId)
   - refreshToken(refreshToken)
   - forgotPassword(email)
   - resetPassword(token, newPassword)
   - verifyEmail(token)
   - generateTokens(userId, role)
   - hashPassword(password)
   - comparePassword(password, hash)

2. src/services/auth/authController.js
   Implement endpoints:
   - POST /api/v1/auth/register
   - POST /api/v1/auth/login
   - POST /api/v1/auth/logout
   - POST /api/v1/auth/refresh
   - POST /api/v1/auth/forgot-password
   - POST /api/v1/auth/reset-password
   - POST /api/v1/auth/verify-email

3. src/services/auth/authRoutes.js
   Define routes with validation

4. src/services/auth/authValidation.js
   Validation schemas using Joi:
   - registerSchema
   - loginSchema
   - forgotPasswordSchema
   - resetPasswordSchema

5. src/middleware/auth.js
   Implement:
   - verifyToken middleware
   - requireAuth middleware
   - requireRole(role) middleware

6. src/config/jwt.js
   JWT configuration:
   - Secret from env
   - Token expiration times
   - Refresh token logic

IMPLEMENTATION DETAILS:

REGISTRATION:
1. Validate input (email format, password strength)
2. Check if user exists
3. Hash password with bcrypt (10 salt rounds)
4. Create user in database
5. Generate email verification token
6. Send verification email
7. Return success with user data (no password)

LOGIN:
1. Validate input
2. Find user by email
3. Check if user exists
4. Verify password
5. Check if email is verified
6. Generate access token (15 min expiry)
7. Generate refresh token (7 days expiry)
8. Store refresh token in database
9. Update last login time
10. Return tokens and user data

PASSWORD RESET:
1. Forgot password: Send email with reset token
2. Reset password: Verify token, update password
3. Token expires after 1 hour

JWT TOKENS:
- Access token payload: { userId, email, role }
- Refresh token: longer expiry
- Sign with JWT_SECRET from env

SECURITY:
- Password min length: 8 characters
- Must include: uppercase, lowercase, number
- Rate limiting: 5 attempts per 15 min
- Bcrypt salt rounds: 10
- JWT secret: strong random string

ERROR HANDLING:
- Invalid credentials → 401
- User already exists → 409
- Validation errors → 400
- Server errors → 500
- Clear, consistent error messages

TESTING:
Create tests/unit/auth.test.js:
- Test successful registration
- Test duplicate email
- Test successful login
- Test invalid password
- Test token generation
- Test token verification
- Test password reset flow

API DOCUMENTATION:
Document each endpoint:
- Request format
- Response format
- Error responses
- Example requests

DELIVERABLES:
1. All authentication files created
2. All endpoints working
3. JWT tokens generated correctly
4. Password hashing working
5. Tests passing
6. API documentation updated
7. Postman collection with examples

Implement complete authentication system and provide summary.
```

</details>

---

## 🎯 Quick Start Commands

### To Start Multi-Agent Development

**Option 1: Sequential (Recommended for first time)**
```
"Let's start multi-agent development. Launch Agent 1 (DevOps AWS Setup) first."

Then after completion:
"Great! Now launch Agent 2 (Backend Project Setup)"

Continue sequentially through agents 1-4.
```

**Option 2: Parallel (For experienced users)**
```
"Launch these agents in parallel:
- Agent 2 (Backend Project Setup)
- Agent 4 (Flutter Project Setup)"

"While those run, also launch Agent 1 (DevOps AWS Setup)"
```

**Option 3: Full Auto (Let me orchestrate)**
```
"Execute Phase 0 with full multi-agent orchestration.
Launch all 4 agents and coordinate their work."
```

---

## 📊 Agent Execution Tracker

Keep track of completed agents:

```markdown
## Phase 0 Agents

- [ ] Agent 1: DevOps - AWS Setup (2 hours)
- [ ] Agent 2: Backend - Project Init (4 hours)
- [ ] Agent 3: Database - Schema Design (6 hours)
- [ ] Agent 4: Mobile - Flutter Setup (4 hours)

## Phase 1 Agents

- [ ] Agent 5: Backend - Authentication (20 hours)
- [ ] Agent 6: Integration - Firebase Setup (8 hours)
- [ ] Agent 7: Backend - Customer APIs (20 hours)
- [ ] Agent 8: Backend - Vehicle APIs (20 hours)
- [ ] Agent 9: Backend - Service APIs (20 hours)
- [ ] Agent 10: Backend - Appointment APIs (20 hours)

## Phase 2 Agents

- [ ] Agent 11: Integration - Stripe Payments (16 hours)
- [ ] Agent 12: Backend - Payment APIs (16 hours)

## Phase 3 Agents

- [ ] Agent 13: Mobile - Customer Auth Screens (20 hours)
- [ ] Agent 14: Mobile - Customer Home & Vehicles (20 hours)
- [ ] Agent 15: Mobile - Customer Services & Booking (20 hours)
- [ ] Agent 16: Mobile - Customer Appointments (20 hours)
- [ ] Agent 17: Mobile - Customer Payment & History (20 hours)
- [ ] Agent 18: Mobile - Customer Profile & Polish (20 hours)
```

---

## 🚦 Agent Status Codes

When agents complete, they'll report status:

- ✅ **SUCCESS**: Task completed successfully
- ⚠️ **PARTIAL**: Task mostly complete but has minor issues
- ❌ **BLOCKED**: Task blocked by dependency
- 🔄 **IN PROGRESS**: Task still running
- ⏸️ **PAUSED**: Task paused, waiting for input

---

## 💡 Pro Tips

### 1. **Review Agent Output Immediately**
- Don't launch too many agents without reviewing
- Verify quality before moving forward
- Fix issues early

### 2. **Start with Phase 0**
- Complete all 4 Phase 0 agents first
- Don't skip to Phase 1 until Phase 0 is solid
- Build on a strong foundation

### 3. **Test As You Go**
- Test each agent's output
- Run the code locally
- Verify it works before continuing

### 4. **Document Progress**
- Keep notes on what's completed
- Track any issues or deviations
- Update your progress tracker

### 5. **Ask Questions**
- If agent output is unclear, ask
- Request clarifications
- Get examples if needed

---

## 🎬 Ready to Start?

**Say one of these to begin:**

1. "Launch Agent 1 - DevOps AWS Setup"
2. "Start multi-agent development with Phase 0"
3. "Execute all Phase 0 agents sequentially"
4. "Let's begin building Town Car with agents"

**I'll immediately launch the appropriate agent and start building!** 🚀

---

**Document Version**: 1.0
**Created**: November 10, 2024
**Status**: Ready to Execute
**Next Action**: Tell me which agent to launch!

**Let's build Town Car together with AI agents! 🤖💪**
