# Town Car Backend API

> Complete backend API server for Town Car mobile application - A comprehensive car maintenance center management system.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Project Structure](#project-structure)
- [Contributing](#contributing)

## Overview

Town Car Backend is a RESTful API server built with Node.js and Express.js that powers the Town Car mobile application. It provides comprehensive functionality for managing car maintenance appointments, vehicle records, service catalogs, payments, and customer relationships.

## Features

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (Customer, Admin, Mechanic, Receptionist)
- Refresh token mechanism
- Password reset functionality
- FCM token management for push notifications

### User Management
- User registration and profile management
- Multiple user roles
- Account status management
- Profile image upload

### Vehicle Management
- Multiple vehicles per user
- Vehicle details and documentation
- Service history tracking
- Maintenance reminders

### Service Catalog
- Comprehensive service listing
- Category-based organization
- Service packages and bundles
- Pricing management

### Appointment System
- Available time slot checking
- Appointment booking and management
- Status tracking (Pending, Confirmed, In Progress, Completed, Cancelled)
- Mechanic assignment
- Service history

### Payment Processing
- Stripe integration
- Multiple payment methods
- Payment history
- Refund management
- Receipt generation

### Notifications
- Push notifications via Firebase
- SMS notifications via Twilio
- Email notifications via SendGrid
- In-app notifications

### Additional Features
- Loyalty points system
- Review and rating system
- Real-time availability checking
- Comprehensive audit logging

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.x
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: Joi
- **Payment**: Stripe
- **Notifications**:
  - Firebase Cloud Messaging (Push)
  - Twilio (SMS)
  - SendGrid (Email)
- **Caching**: Redis
- **File Upload**: Multer
- **Security**: Helmet, CORS, bcrypt
- **Logging**: Winston, Morgan
- **Testing**: Jest, Supertest
- **Containerization**: Docker, Docker Compose

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 13+
- Redis (optional, for caching)
- Docker and Docker Compose (optional)

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd town-car-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` file with your configuration:

```env
# Application
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/towncar_db?schema=public"

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d

# Stripe
STRIPE_SECRET_KEY=sk_test_your_key

# Twilio
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token

# SendGrid
SENDGRID_API_KEY=your_api_key

# Firebase
FIREBASE_SERVICE_ACCOUNT_PATH=./config/firebase-service-account.json
```

### 4. Set up database

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# (Optional) Seed database
npm run prisma:seed
```

## Configuration

### Database Configuration

The application uses Prisma ORM with PostgreSQL. Configure the database URL in `.env`:

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
```

### Stripe Configuration

1. Create a Stripe account at https://stripe.com
2. Get your API keys from the dashboard
3. Add them to `.env`

### Firebase Configuration

1. Create a Firebase project
2. Download the service account JSON file
3. Place it in `config/firebase-service-account.json`
4. Add the path to `.env`

### Twilio Configuration

1. Create a Twilio account
2. Get your Account SID and Auth Token
3. Add them to `.env`

### SendGrid Configuration

1. Create a SendGrid account
2. Generate an API key
3. Add it to `.env`

## Running the Application

### Development Mode

```bash
npm run dev
```

The server will start on `http://localhost:3000` with hot-reload enabled.

### Production Mode

```bash
npm start
```

### Using Docker

```bash
# Start all services (backend + postgres + redis)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Docker Services

- **Backend API**: http://localhost:3000
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379
- **pgAdmin**: http://localhost:5050 (admin@towncar.com / admin)

## API Documentation

### Base URL

```
http://localhost:3000/api/v1
```

### Health Check

```
GET /health
```

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | Login user | No |
| POST | `/auth/refresh-token` | Refresh access token | No |
| POST | `/auth/logout` | Logout user | Yes |
| POST | `/auth/logout-all` | Logout from all devices | Yes |
| GET | `/auth/me` | Get current user | Yes |
| PUT | `/auth/change-password` | Change password | Yes |
| POST | `/auth/forgot-password` | Request password reset | No |
| POST | `/auth/reset-password` | Reset password | No |
| POST | `/auth/fcm-token` | Update FCM token | Yes |

### User Endpoints

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/users/profile` | Get user profile | Yes | Any |
| PUT | `/users/profile` | Update profile | Yes | Any |
| POST | `/users/profile/image` | Upload profile image | Yes | Any |
| GET | `/users` | Get all users | Yes | Admin |
| GET | `/users/:id` | Get user by ID | Yes | Admin |
| PUT | `/users/:id/status` | Update user status | Yes | Admin |
| DELETE | `/users/:id` | Delete user | Yes | Admin |

### Vehicle Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/vehicles/my-vehicles` | Get my vehicles | Yes |
| POST | `/vehicles` | Add new vehicle | Yes |
| GET | `/vehicles/:id` | Get vehicle details | Yes |
| PUT | `/vehicles/:id` | Update vehicle | Yes |
| DELETE | `/vehicles/:id` | Delete vehicle | Yes |
| GET | `/vehicles/:id/service-history` | Get service history | Yes |

### Service Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/services` | Get all services | No |
| GET | `/services/:id` | Get service details | No |
| GET | `/services/category/:category` | Get by category | No |
| POST | `/services` | Create service | Yes (Admin) |
| PUT | `/services/:id` | Update service | Yes (Admin) |
| DELETE | `/services/:id` | Delete service | Yes (Admin) |

### Appointment Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/appointments/my-appointments` | Get my appointments | Yes |
| GET | `/appointments/available-slots` | Get available slots | Yes |
| POST | `/appointments` | Create appointment | Yes |
| GET | `/appointments/:id` | Get appointment details | Yes |
| PUT | `/appointments/:id` | Update appointment | Yes |
| PUT | `/appointments/:id/cancel` | Cancel appointment | Yes |
| PUT | `/appointments/:id/status` | Update status | Yes (Staff) |

### Payment Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/payments/my-payments` | Get payment history | Yes |
| POST | `/payments/create-intent` | Create payment intent | Yes |
| POST | `/payments/confirm` | Confirm payment | Yes |
| GET | `/payments/:id` | Get payment details | Yes |
| GET | `/payments/:id/receipt` | Get receipt | Yes |
| POST | `/payments/:id/refund` | Refund payment | Yes (Admin) |

### Notification Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/notifications/my-notifications` | Get notifications | Yes |
| GET | `/notifications/unread-count` | Get unread count | Yes |
| PUT | `/notifications/:id/read` | Mark as read | Yes |
| PUT | `/notifications/mark-all-read` | Mark all as read | Yes |
| DELETE | `/notifications/:id` | Delete notification | Yes |

For detailed API documentation with request/response examples, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

## Testing

### Run all tests

```bash
npm test
```

### Run tests in watch mode

```bash
npm run test:watch
```

### Run tests with coverage

```bash
npm test -- --coverage
```

### Test Structure

```
tests/
├── setup.js           # Test configuration
├── auth.test.js       # Authentication tests
├── users.test.js      # User management tests
├── vehicles.test.js   # Vehicle management tests
├── appointments.test.js # Appointment tests
└── payments.test.js   # Payment tests
```

## Deployment

### Environment Setup

1. Set `NODE_ENV=production`
2. Use strong JWT secrets
3. Configure production database
4. Set up SSL certificates
5. Configure CORS for your domain

### Using Docker

```bash
# Build production image
docker build -t towncar-backend:latest .

# Run container
docker run -p 3000:3000 --env-file .env towncar-backend:latest
```

### Using Docker Compose

```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Cloud Deployment

The application can be deployed to:
- AWS (EC2, ECS, Elastic Beanstalk)
- Google Cloud Platform (Cloud Run, App Engine)
- Azure (App Service, Container Instances)
- Heroku
- DigitalOcean (App Platform, Droplets)

## Project Structure

```
town-car-backend/
├── src/
│   ├── config/          # Configuration files
│   │   ├── database.js  # Prisma client
│   │   └── logger.js    # Winston logger
│   ├── middleware/      # Express middleware
│   │   ├── auth.js      # Authentication
│   │   ├── errorHandler.js # Error handling
│   │   ├── validate.js  # Validation
│   │   └── rateLimiter.js # Rate limiting
│   ├── models/          # (Prisma schema in prisma/)
│   ├── services/        # Business logic
│   │   └── auth/        # Auth service
│   ├── controllers/     # Route controllers
│   │   └── authController.js
│   ├── routes/          # API routes
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── vehicles.js
│   │   ├── services.js
│   │   ├── appointments.js
│   │   ├── payments.js
│   │   └── notifications.js
│   ├── utils/           # Helper functions
│   │   ├── response.js  # Standard responses
│   │   ├── AppError.js  # Custom error class
│   │   └── asyncHandler.js # Async wrapper
│   ├── validators/      # Joi schemas
│   │   └── authValidator.js
│   ├── app.js          # Express app
│   └── server.js       # Server entry point
├── tests/              # Test files
├── prisma/             # Prisma schema
│   └── schema.prisma
├── logs/               # Application logs
├── uploads/            # Uploaded files
├── .env.example        # Environment template
├── .gitignore
├── package.json
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email support@towncar.com or join our Slack channel.

## Roadmap

- [ ] Real-time notifications via WebSockets
- [ ] Advanced analytics dashboard
- [ ] Mobile app integration testing
- [ ] Multi-language support
- [ ] Advanced reporting features
- [ ] Integration with third-party auto parts suppliers
- [ ] AI-based predictive maintenance

---

**Built with ❤️ by the Town Car Team**
