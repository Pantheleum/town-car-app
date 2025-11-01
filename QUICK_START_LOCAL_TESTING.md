# 🚀 QUICK START: Test Apps Locally (30 Minutes)

## Step 1: Start Backend (5 minutes)

```bash
# Navigate to backend
cd C:\Users\USER\PycharmProjects\PythonProject1\town-car-backend

# Install dependencies
npm install

# Create local database (SQLite for quick testing)
# Edit .env and set: DATABASE_URL="file:./dev.db"

# Run migrations
npx prisma migrate dev

# Seed with test data
npx prisma db seed

# Start server
npm run dev
```

**Backend will run on:** http://localhost:3000

**Test it:** Open browser → http://localhost:3000/health

---

## Step 2: Run Customer App (10 minutes)

```bash
# Navigate to customer app
cd C:\Users\USER\PycharmProjects\PythonProject1\town-car-customer-app

# Install dependencies
flutter pub get

# Run app on connected device/emulator
flutter run
```

**Test login:**
- Email: customer@test.com
- Password: Test@123456

---

## Step 3: Run Admin App (10 minutes)

```bash
# Navigate to admin app
cd C:\Users\USER\PycharmProjects\PythonProject1\town-car-admin-app

# Install dependencies
flutter pub get

# Run app on connected device/emulator
flutter run
```

**Test login:**
- Email: admin@towncar.com
- Password: Admin@123456

---

## Step 4: Test Key Features (5 minutes)

### In Customer App:
1. Register new account
2. Add a vehicle
3. Browse services
4. Book an appointment (test mode)

### In Admin App:
1. View dashboard metrics
2. Check appointments list
3. View customer database
4. Browse service catalog

---

## Troubleshooting

### Backend won't start
```bash
# Check Node.js version (need 18+)
node --version

# Reinstall dependencies
rm -rf node_modules
npm install
```

### Flutter app won't run
```bash
# Check Flutter doctor
flutter doctor -v

# Clean and rebuild
flutter clean
flutter pub get
```

### Database errors
```bash
# Reset database
npx prisma migrate reset
npx prisma db seed
```

---

## Quick Build Commands

**Build Android APK (test on device):**
```bash
cd town-car-customer-app
flutter build apk --release
```
APK location: `build/app/outputs/flutter-apk/app-release.apk`

**Install on Android device:**
```bash
adb install build/app/outputs/flutter-apk/app-release.apk
```

---

## Next Steps After Local Testing

Once everything works locally:
1. ✅ Deploy backend to cloud (Render, Railway, or AWS)
2. ✅ Update app configs with production API URL
3. ✅ Rebuild apps with production config
4. ✅ Submit to Google Play / App Store
5. ✅ Launch! 🚀
