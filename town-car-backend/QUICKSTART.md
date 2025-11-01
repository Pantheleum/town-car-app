# Quick Start Guide

Get Town Car Backend API up and running in minutes!

## Prerequisites

Before you begin, ensure you have:

- ✅ Node.js 18+ installed
- ✅ PostgreSQL 13+ installed and running
- ✅ npm or yarn package manager
- ✅ (Optional) Docker and Docker Compose

## Method 1: Local Setup (5 minutes)

### Step 1: Clone and Install

```bash
cd town-car-backend
npm install
```

### Step 2: Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your settings
# Minimum required: DATABASE_URL and JWT_SECRET
```

**Quick .env setup:**

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/towncar_db?schema=public"
JWT_SECRET=your-super-secret-key-change-this
PORT=3000
```

### Step 3: Setup Database

```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed initial data
npm run prisma:seed
```

### Step 4: Start Server

```bash
# Development mode with hot reload
npm run dev

# Production mode
npm start
```

✅ **Server running at http://localhost:3000**

### Test the API

```bash
# Health check
curl http://localhost:3000/health

# Register a user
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

---

## Method 2: Docker Setup (3 minutes)

### Step 1: Configure Environment

```bash
# Copy environment template
cp .env.example .env
```

### Step 2: Start with Docker Compose

```bash
# Start all services (backend + postgres + redis + pgAdmin)
docker-compose up -d

# View logs
docker-compose logs -f backend
```

### Step 3: Setup Database

```bash
# Run migrations
docker-compose exec backend npm run prisma:migrate

# Seed data
docker-compose exec backend npm run prisma:seed
```

✅ **Services running:**
- Backend API: http://localhost:3000
- pgAdmin: http://localhost:5050 (admin@towncar.com / admin)

---

## Method 3: Automated Setup Script

### Windows

```bash
# Run setup script
scripts\setup.bat

# Then start the server
npm run dev
```

### Linux/Mac

```bash
# Make script executable
chmod +x scripts/setup.sh

# Run setup script
./scripts/setup.sh

# Then start the server
npm run dev
```

---

## Test Credentials (After Seeding)

After running `npm run prisma:seed`, use these credentials:

**Admin User:**
- Email: `admin@towncar.com`
- Password: `Admin@123456`

**Customer User:**
- Email: `customer@example.com`
- Password: `Admin@123456`

---

## Quick Test with cURL

### 1. Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "emailOrPhone": "customer@example.com",
    "password": "Admin@123456"
  }'
```

**Copy the `accessToken` from response**

### 2. Get Profile

```bash
curl http://localhost:3000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 3. Get Services

```bash
curl http://localhost:3000/api/v1/services
```

---

## Project Structure Overview

```
town-car-backend/
├── src/
│   ├── app.js              # Express app configuration
│   ├── server.js           # Server entry point
│   ├── config/             # Database, logger config
│   ├── middleware/         # Auth, validation, errors
│   ├── routes/             # API routes
│   ├── controllers/        # Request handlers
│   ├── services/           # Business logic
│   ├── validators/         # Input validation
│   └── utils/              # Helper functions
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seed.js             # Seed data
├── tests/                  # Test files
├── .env                    # Environment variables
└── package.json            # Dependencies
```

---

## Common Commands

```bash
# Development
npm run dev                 # Start dev server with hot reload
npm test                    # Run tests
npm run prisma:studio       # Open Prisma Studio (DB GUI)

# Database
npm run prisma:generate     # Generate Prisma client
npm run prisma:migrate      # Run migrations
npm run prisma:seed         # Seed database

# Production
npm start                   # Start production server

# Docker
docker-compose up -d        # Start all services
docker-compose down         # Stop all services
docker-compose logs -f      # View logs
```

---

## API Endpoints Summary

### Authentication
- `POST /api/v1/auth/register` - Register user
- `POST /api/v1/auth/login` - Login
- `GET /api/v1/auth/me` - Get profile

### Vehicles
- `GET /api/v1/vehicles/my-vehicles` - Get my vehicles
- `POST /api/v1/vehicles` - Add vehicle

### Services
- `GET /api/v1/services` - List all services
- `GET /api/v1/services/:id` - Get service details

### Appointments
- `GET /api/v1/appointments/my-appointments` - Get my appointments
- `POST /api/v1/appointments` - Book appointment
- `GET /api/v1/appointments/available-slots` - Check availability

### Payments
- `GET /api/v1/payments/my-payments` - Payment history
- `POST /api/v1/payments/create-intent` - Create payment

### Notifications
- `GET /api/v1/notifications/my-notifications` - Get notifications
- `PUT /api/v1/notifications/:id/read` - Mark as read

**Full API Documentation:** See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

---

## Troubleshooting

### Port Already in Use

```bash
# Change PORT in .env file
PORT=3001
```

### Database Connection Failed

```bash
# Check PostgreSQL is running
# Windows: Check Services
# Mac: brew services list
# Linux: systemctl status postgresql

# Verify DATABASE_URL in .env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
```

### Prisma Client Not Generated

```bash
npm run prisma:generate
```

### Cannot Find Module Errors

```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

---

## Next Steps

1. ✅ Server is running
2. 📖 Read [README.md](./README.md) for full documentation
3. 📚 Check [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for API details
4. 🧪 Run tests: `npm test`
5. 🎨 Try Prisma Studio: `npm run prisma:studio`
6. 🚀 Start building your mobile app!

---

## Need Help?

- 📧 Email: support@towncar.com
- 📖 Documentation: Full README.md
- 🐛 Issues: Check error logs in `logs/` directory

---

**Happy Coding! 🚗💨**
