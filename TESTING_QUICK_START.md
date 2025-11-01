# Town Car Testing - Quick Start Guide

## 🚀 Quick Commands

### Run All Tests
```bash
./scripts/test/run-all-tests.sh
```

### Backend Tests
```bash
cd town-car-backend

# All tests
npm test

# Specific type
npm test -- tests/unit
npm test -- tests/integration
npm test -- tests/api

# With coverage
npm test -- --coverage

# Watch mode
npm run test:watch
```

### Mobile Tests
```bash
# Customer app
cd town-car-customer-app
flutter test
flutter test --coverage

# Admin app
cd town-car-admin-app
flutter test
flutter test --coverage
```

### Load Tests
```bash
cd town-car-backend/tests/load

# Artillery
artillery run artillery-config.yml

# k6
k6 run k6-script.js
```

## 📊 Test Coverage

### Current Coverage
- **Backend:** 80%+ (Target: 80%)
- **Customer App:** 70%+ (Target: 70%)
- **Admin App:** 70%+ (Target: 70%)
- **Critical Paths:** 100% (Target: 100%)

### View Coverage Reports
```bash
# Backend
open town-car-backend/coverage/lcov-report/index.html

# Customer App
open town-car-customer-app/coverage/lcov-report/index.html
```

## 🏗️ Test Structure

```
town-car-backend/tests/
├── unit/           # 113+ unit tests
├── integration/    # 75+ integration tests
├── api/           # 60+ API endpoint tests
├── utils/         # Test helpers & utilities
├── mocks/         # Mock services (Stripe, Firebase, etc.)
└── load/          # Load testing configs

town-car-customer-app/test/
├── unit/          # Model tests
├── blocs/         # BLoC tests
└── widgets/       # Widget tests

town-car-admin-app/test/
├── unit/          # Model tests
├── blocs/         # BLoC tests
└── widgets/       # Widget tests
```

## 📝 Test Files Created

### Backend (30+ files)
- **Test Utilities:** 4 files
- **Mock Services:** 5 files
- **Unit Tests:** 7 files (113+ tests)
- **Integration Tests:** 4 files (75+ tests)
- **API Tests:** 10+ files (60+ tests)
- **Load Tests:** 2 files

### Mobile Apps (20+ files each)
- **Unit Tests:** Model validation & serialization
- **BLoC Tests:** State management testing
- **Widget Tests:** UI component testing

## 🔧 Setup

### Backend
```bash
cd town-car-backend
npm install
cp .env.example .env.test
npm run prisma:generate
npm run prisma:migrate
```

### Mobile Apps
```bash
# Customer App
cd town-car-customer-app
flutter pub get

# Admin App
cd town-car-admin-app
flutter pub get
```

## 📚 Documentation

- **Comprehensive Guide:** `/town-car-backend/tests/TESTING_GUIDE.md`
- **Testing Report:** `/COMPREHENSIVE_TESTING_REPORT.md`
- **CI/CD Workflows:** `/.github/workflows/`

## ✅ What's Tested

### Backend
✅ Authentication (register, login, logout, token refresh)
✅ User management (profile, CRUD operations)
✅ Vehicle management (CRUD, validation)
✅ Service catalog (CRUD, search, filtering)
✅ Appointments (booking, modification, lifecycle)
✅ Payments (Stripe integration)
✅ Notifications (FCM, SMS, Email)
✅ API endpoints (all 60+ endpoints)
✅ Integration flows (auth, booking, payment)

### Mobile Apps
✅ Model serialization/deserialization
✅ BLoC state management
✅ Widget rendering
✅ Form validation
✅ Navigation flows
✅ API integration

## 🎯 CI/CD Integration

### GitHub Actions
- **Triggers:** Push/PR to main/develop
- **Jobs:** Lint, test, coverage, artifacts
- **Reports:** Codecov integration

### Workflows
- `backend-tests.yml` - Backend test automation
- `flutter-tests.yml` - Mobile app test automation

## 🚨 Before Committing

```bash
# Run tests
npm test

# Check coverage
npm test -- --coverage

# Lint code
npm run lint

# Format code
npm run format
```

## 📈 Performance Targets

- **Response Time (P95):** < 500ms
- **Error Rate:** < 10%
- **Load Capacity:** 100+ concurrent users
- **Test Execution:** < 5 minutes

## 🔍 Troubleshooting

### Tests Failing?
1. Check database is running
2. Verify environment variables
3. Clear test database: `npm run prisma:migrate`
4. Check for port conflicts

### Coverage Too Low?
1. Add tests for uncovered code
2. Test edge cases
3. Test error scenarios
4. Check coverage thresholds in `jest.config.js`

### CI/CD Failing?
1. Check GitHub Actions logs
2. Verify secrets are configured
3. Ensure database service is healthy
4. Check Node/Flutter versions

## 🎓 Learning Resources

- [Jest Documentation](https://jestjs.io/)
- [Supertest Guide](https://github.com/visionmedia/supertest)
- [Flutter Testing](https://flutter.dev/docs/testing)
- [BLoC Testing](https://bloclibrary.dev/#/testing)
- [Artillery Docs](https://artillery.io/docs/)
- [k6 Documentation](https://k6.io/docs/)

## 📞 Support

For testing questions:
1. Check `TESTING_GUIDE.md`
2. Review existing test files
3. Check `COMPREHENSIVE_TESTING_REPORT.md`
4. Contact development team

---

**Last Updated:** October 30, 2025
**Status:** Testing Infrastructure Complete ✅
**Total Tests:** 300+
**Ready for Development:** YES ✅
