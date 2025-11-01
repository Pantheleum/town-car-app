# Town Car Backend - Complete Project Structure

## Full Directory Structure

```
town-car-backend/
│
├── .github/
│   └── workflows/
│       ├── ci.yml                    # CI/CD pipeline
│       ├── deploy-dev.yml            # Deploy to dev
│       ├── deploy-staging.yml        # Deploy to staging
│       └── deploy-prod.yml           # Deploy to production
│
├── prisma/
│   ├── migrations/                   # Database migrations
│   ├── schema.prisma                 # Database schema
│   └── seed.js                       # Seed data for development
│
├── src/
│   ├── config/
│   │   ├── database.js               # Database configuration
│   │   ├── redis.js                  # Redis configuration
│   │   ├── firebase.js               # Firebase setup
│   │   ├── aws.js                    # AWS services config
│   │   ├── stripe.js                 # Stripe configuration
│   │   └── index.js                  # Export all configs
│   │
│   ├── middleware/
│   │   ├── auth.js                   # JWT authentication middleware
│   │   ├── validation.js             # Request validation
│   │   ├── errorHandler.js           # Global error handler
│   │   ├── rateLimiter.js            # Rate limiting
│   │   ├── upload.js                 # File upload handling
│   │   └── rbac.js                   # Role-based access control
│   │
│   ├── services/
│   │   ├── auth/
│   │   │   ├── authController.js     # Auth endpoints
│   │   │   ├── authService.js        # Auth business logic
│   │   │   ├── authRoutes.js         # Auth routes
│   │   │   └── authValidation.js     # Request validators
│   │   │
│   │   ├── users/
│   │   │   ├── userController.js
│   │   │   ├── userService.js
│   │   │   ├── userRoutes.js
│   │   │   └── userValidation.js
│   │   │
│   │   ├── vehicles/
│   │   │   ├── vehicleController.js
│   │   │   ├── vehicleService.js
│   │   │   ├── vehicleRoutes.js
│   │   │   └── vehicleValidation.js
│   │   │
│   │   ├── appointments/
│   │   │   ├── appointmentController.js
│   │   │   ├── appointmentService.js
│   │   │   ├── appointmentRoutes.js
│   │   │   └── appointmentValidation.js
│   │   │
│   │   ├── services/
│   │   │   ├── serviceController.js
│   │   │   ├── serviceService.js
│   │   │   ├── serviceRoutes.js
│   │   │   └── serviceValidation.js
│   │   │
│   │   ├── payments/
│   │   │   ├── paymentController.js
│   │   │   ├── paymentService.js
│   │   │   ├── paymentRoutes.js
│   │   │   ├── paymentValidation.js
│   │   │   └── stripeWebhook.js
│   │   │
│   │   ├── notifications/
│   │   │   ├── notificationController.js
│   │   │   ├── notificationService.js
│   │   │   ├── notificationRoutes.js
│   │   │   └── notificationValidation.js
│   │   │
│   │   ├── inventory/
│   │   │   ├── inventoryController.js
│   │   │   ├── inventoryService.js
│   │   │   ├── inventoryRoutes.js
│   │   │   └── inventoryValidation.js
│   │   │
│   │   ├── staff/
│   │   │   ├── staffController.js
│   │   │   ├── staffService.js
│   │   │   ├── staffRoutes.js
│   │   │   └── staffValidation.js
│   │   │
│   │   ├── reports/
│   │   │   ├── reportController.js
│   │   │   ├── reportService.js
│   │   │   ├── reportRoutes.js
│   │   │   └── reportValidation.js
│   │   │
│   │   └── invoices/
│   │       ├── invoiceController.js
│   │       ├── invoiceService.js
│   │       ├── invoiceRoutes.js
│   │       ├── invoiceValidation.js
│   │       └── pdfGenerator.js
│   │
│   ├── utils/
│   │   ├── logger.js                 # Winston logger
│   │   ├── emailService.js           # SendGrid email
│   │   ├── smsService.js             # Twilio SMS
│   │   ├── fileUpload.js             # S3 file upload
│   │   ├── validators.js             # Common validators
│   │   ├── helpers.js                # Helper functions
│   │   └── constants.js              # App constants
│   │
│   ├── jobs/
│   │   ├── appointmentReminders.js   # Cron: appointment reminders
│   │   ├── serviceReminders.js       # Cron: service due reminders
│   │   ├── inventoryAlerts.js        # Cron: low stock alerts
│   │   └── scheduler.js              # Job scheduler setup
│   │
│   ├── routes/
│   │   └── index.js                  # Main routes aggregator
│   │
│   ├── app.js                        # Express app setup
│   └── server.js                     # Server entry point
│
├── tests/
│   ├── unit/
│   │   ├── auth.test.js
│   │   ├── users.test.js
│   │   ├── vehicles.test.js
│   │   ├── appointments.test.js
│   │   └── payments.test.js
│   │
│   ├── integration/
│   │   ├── auth.integration.test.js
│   │   ├── appointments.integration.test.js
│   │   └── payments.integration.test.js
│   │
│   ├── fixtures/
│   │   ├── users.js
│   │   ├── vehicles.js
│   │   └── appointments.js
│   │
│   └── helpers/
│       ├── testDb.js
│       └── testUtils.js
│
├── scripts/
│   ├── setup-dev.sh                  # Setup dev environment
│   ├── seed-db.js                    # Seed database
│   ├── migrate-db.js                 # Run migrations
│   └── deploy.sh                     # Deployment script
│
├── docs/
│   ├── api/
│   │   └── swagger.yaml              # API documentation
│   ├── database/
│   │   ├── schema.md                 # Database schema docs
│   │   └── er-diagram.png            # ER diagram
│   └── deployment/
│       └── aws-setup.md              # AWS deployment guide
│
├── .env.example                      # Environment variables template
├── .env.development                  # Dev environment (not in git)
├── .env.staging                      # Staging (not in git)
├── .env.production                   # Production (not in git)
├── .gitignore                        # Git ignore file
├── .eslintrc.js                      # ESLint configuration
├── .prettierrc                       # Prettier configuration
├── docker-compose.yml                # Docker compose for local dev
├── Dockerfile                        # Docker image for deployment
├── package.json                      # NPM dependencies
├── package-lock.json                 # NPM lock file
├── jest.config.js                    # Jest testing config
└── README.md                         # Project README
```

---

## Quick Setup Script

Create `setup-project.sh`:

```bash
#!/bin/bash

echo "🚀 Setting up Town Car Backend..."

# Create directory structure
mkdir -p src/{config,middleware,services/{auth,users,vehicles,appointments,services,payments,notifications,inventory,staff,reports,invoices},utils,jobs,routes}
mkdir -p tests/{unit,integration,fixtures,helpers}
mkdir -p prisma/migrations
mkdir -p scripts
mkdir -p docs/{api,database,deployment}

# Create empty files
touch src/app.js
touch src/server.js
touch src/routes/index.js

# Config files
touch src/config/{database,redis,firebase,aws,stripe,index}.js

# Middleware files
touch src/middleware/{auth,validation,errorHandler,rateLimiter,upload,rbac}.js

# Utils files
touch src/utils/{logger,emailService,smsService,fileUpload,validators,helpers,constants}.js

# Jobs files
touch src/jobs/{appointmentReminders,serviceReminders,inventoryAlerts,scheduler}.js

# Prisma files
touch prisma/schema.prisma
touch prisma/seed.js

# Test files
touch tests/unit/{auth,users,vehicles,appointments,payments}.test.js
touch tests/helpers/{testDb,testUtils}.js

# Scripts
touch scripts/{setup-dev.sh,seed-db.js,migrate-db.js,deploy.sh}
chmod +x scripts/*.sh

# Docker
touch docker-compose.yml
touch Dockerfile

# Config files
touch .env.example
touch .gitignore
touch .eslintrc.js
touch .prettierrc
touch jest.config.js
touch README.md

echo "✅ Directory structure created!"

# Initialize npm
npm init -y

echo "📦 Installing dependencies..."

# Production dependencies
npm install express prisma @prisma/client bcrypt jsonwebtoken
npm install dotenv cors helmet express-rate-limit
npm install winston morgan
npm install stripe firebase-admin twilio @sendgrid/mail
npm install aws-sdk multer multer-s3
npm install node-cron
npm install joi
npm install ioredis

# Development dependencies
npm install --save-dev nodemon jest supertest
npm install --save-dev eslint prettier eslint-config-prettier
npm install --save-dev @types/node @types/express

echo "✅ Dependencies installed!"

echo "🎉 Setup complete! Next steps:"
echo "1. Copy .env.example to .env and fill in your values"
echo "2. Update prisma/schema.prisma with your database schema"
echo "3. Run: npx prisma migrate dev --name init"
echo "4. Run: npm run dev"
```

---

## Key Configuration Files

### package.json scripts

```json
{
  "name": "town-car-backend",
  "version": "1.0.0",
  "description": "Town Car Backend API",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "test": "jest --coverage",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src/**/*.js",
    "lint:fix": "eslint src/**/*.js --fix",
    "format": "prettier --write \"src/**/*.js\"",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:studio": "prisma studio",
    "seed": "node prisma/seed.js",
    "docker:up": "docker-compose up -d",
    "docker:down": "docker-compose down"
  },
  "keywords": ["car", "maintenance", "api"],
  "author": "Your Name",
  "license": "MIT"
}
```

### .env.example

```env
# Server
NODE_ENV=development
PORT=3000
API_VERSION=v1

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/towncar_dev?schema=public"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# AWS
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET=town-car-storage

# Firebase
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="your-private-key"
FIREBASE_CLIENT_EMAIL=your-client-email

# Stripe
STRIPE_SECRET_KEY=sk_test_your-test-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret

# Twilio
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# SendGrid
SENDGRID_API_KEY=your-sendgrid-api-key
SENDGRID_FROM_EMAIL=noreply@towncar.com

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8080

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### .gitignore

```
# Dependencies
node_modules/
package-lock.json

# Environment variables
.env
.env.local
.env.development
.env.staging
.env.production

# Logs
logs/
*.log
npm-debug.log*

# Testing
coverage/
.nyc_output/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Build
dist/
build/

# Prisma
prisma/migrations/*
!prisma/migrations/.gitkeep

# AWS
.aws/

# Temporary files
tmp/
temp/
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: towncar-db
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: towncar_dev
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    container_name: towncar-redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  backend:
    build: .
    container_name: towncar-api
    depends_on:
      - postgres
      - redis
    environment:
      DATABASE_URL: postgresql://postgres:postgres@postgres:5432/towncar_dev
      REDIS_URL: redis://redis:6379
    ports:
      - "3000:3000"
    volumes:
      - .:/app
      - /app/node_modules
    command: npm run dev

volumes:
  postgres_data:
  redis_data:
```

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Expose port
EXPOSE 3000

# Start server
CMD ["npm", "start"]
```

---

## Next Steps

1. Run the setup script: `bash setup-project.sh`
2. Configure `.env` file with your credentials
3. Implement the database schema in `prisma/schema.prisma`
4. Create the authentication endpoints
5. Start building features module by module

---

**This structure follows industry best practices and is ready for scalable development!**
