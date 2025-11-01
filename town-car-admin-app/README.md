# Town Car Admin App

A Flutter mobile application for administrators to manage the Town Car auto service business.

## Project Status

**Current Implementation:** 45% Complete
**Last Updated:** October 30, 2025

### Progress Overview
- Authentication & Dashboard: ✅ 100% Complete
- Appointments Module: 🔄 70% Complete (BLoC ✅, Widgets ✅, Screens ⏳)
- Customers Module: ⏳ 10% Complete
- Services Module: ⏳ 10% Complete
- Staff Module: ⏳ 10% Complete
- Inventory Module: ⏳ 5% Complete
- Reports Module: ⏳ 5% Complete

**📖 See detailed status:** [PROJECT_COMPLETION_STATUS.md](PROJECT_COMPLETION_STATUS.md)
**📝 Implementation guide:** [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)
**📊 Full report:** [AGENT_17_COMPLETION_REPORT.md](AGENT_17_COMPLETION_REPORT.md)

## Features

### Dashboard
- Real-time business metrics
- Today's appointment overview
- Revenue tracking
- Customer statistics

### Appointment Management
- View all appointments
- Update appointment status
- Assign technicians
- Appointment calendar view
- Search and filter appointments

### Customer Management
- View customer database
- Customer details and history
- Service history per customer
- Customer analytics

### Service Management
- Add/edit/delete services
- Pricing management
- Service categories
- Duration estimates
- Service analytics

### Staff Management
- Technician management
- Schedule management
- Performance tracking
- Role-based access control

### Inventory Management
- Parts and supplies tracking
- Stock levels
- Reorder alerts
- Supplier management

### Reports & Analytics
- Revenue reports
- Service performance
- Customer insights
- Staff productivity
- Export to PDF/Excel

## Architecture

Clean Architecture with BLoC pattern (same as Customer App).

## Installation

### 1. Install dependencies

```bash
cd town-car-admin-app
flutter pub get
```

### 2. Configure Firebase

Same as Customer App - use separate Firebase app or same project with different configuration.

### 3. Configure API

Edit `lib/core/constants/app_constants.dart` with admin API endpoints.

## Running the App

```bash
# Development
flutter run

# Production build
flutter build apk --release  # Android
flutter build ios --release  # iOS
```

## Admin-Specific Features

### Role-Based Access
- Super Admin: Full access
- Manager: Limited administrative access
- Technician: View and update assigned appointments

### Security
- Enhanced authentication for admin users
- Audit logs for all actions
- Data export restrictions
- Two-factor authentication support

### Analytics Dashboard
- Real-time metrics
- Custom date range reports
- Export functionality
- Chart visualizations using fl_chart

## Key Dependencies

Additional admin-specific dependencies:

```yaml
dependencies:
  # Charts & Analytics
  fl_chart: ^0.65.0
  syncfusion_flutter_charts: ^24.1.41
  syncfusion_flutter_calendar: ^24.1.41

  # PDF & Excel Export
  syncfusion_flutter_pdf: ^24.1.41
  syncfusion_flutter_xlsio: ^24.1.41
  printing: ^5.11.1

  # Data Tables
  data_table_2: ^2.5.11
```

## User Roles

### Super Admin
- Full system access
- User management
- System configuration
- All reports and analytics

### Manager
- Appointment management
- Customer management
- Service management
- Staff scheduling
- Reports (read-only)

### Technician (Mobile View)
- View assigned appointments
- Update appointment status
- Add service notes
- View customer vehicle info

## Deployment

### Android
1. Update `android/app/build.gradle` with signing configuration
2. Build: `flutter build appbundle --release`
3. Upload to Google Play Console

### iOS
1. Configure signing in Xcode
2. Build: `flutter build ios --release`
3. Upload to App Store Connect

## Backup & Data Management

- Automated daily backups
- Data export functionality
- Import historical data
- Database migration tools

## Support

Admin support: admin@towncar.com
Technical documentation: https://docs.towncar.com/admin

## License

Copyright © 2024 Town Car. All rights reserved.
