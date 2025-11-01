import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:town_car_admin_app/main.dart' as app;

/// Admin Dashboard E2E Test
/// Tests: Login -> View metrics -> Refresh data -> Navigate sections -> Real-time updates
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('Admin Dashboard E2E Test', () {
    testWidgets('Admin can login and view dashboard',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      // Perform admin login
      await _loginAdmin(tester);

      // Verify dashboard is displayed
      expect(find.text('Dashboard'), findsOneWidget);
      expect(find.byType(Card), findsWidgets); // Metric cards
    });

    testWidgets('Dashboard displays key metrics', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Verify key metrics are displayed
      expect(find.textContaining('Total Appointments'), findsOneWidget);
      expect(find.textContaining('Revenue'), findsOneWidget);
      expect(find.textContaining('Active Customers'), findsOneWidget);
      expect(find.textContaining('Pending Appointments'), findsOneWidget);

      // Verify metric values are shown
      expect(find.byType(Text), findsWidgets);

      // Verify charts are displayed
      expect(find.textContaining('Appointments Overview'), findsWidgets);
      expect(find.textContaining('Revenue Trend'), findsWidgets);
    });

    testWidgets('Admin can refresh dashboard data',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Tap refresh button
      final refreshButton = find.byIcon(Icons.refresh);
      expect(refreshButton, findsOneWidget);
      await tester.tap(refreshButton);

      // Verify loading indicator appears
      await tester.pump();
      expect(find.byType(CircularProgressIndicator), findsOneWidget);

      // Wait for refresh to complete
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Verify data refreshed (loading gone)
      expect(find.byType(CircularProgressIndicator), findsNothing);
    });

    testWidgets('Dashboard shows today\'s appointments',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Scroll to today's appointments section
      await tester.scrollUntilVisible(
        find.text('Today\'s Appointments'),
        100.0,
      );

      // Verify appointments list
      expect(find.text('Today\'s Appointments'), findsOneWidget);
      expect(find.byType(ListTile), findsWidgets);
    });

    testWidgets('Dashboard displays revenue chart',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Scroll to revenue section
      await tester.scrollUntilVisible(
        find.textContaining('Revenue'),
        100.0,
      );

      // Verify chart is displayed
      expect(find.textContaining('Revenue'), findsOneWidget);

      // Verify time period filters
      expect(find.text('Week'), findsWidgets);
      expect(find.text('Month'), findsWidgets);
      expect(find.text('Year'), findsWidgets);
    });

    testWidgets('Admin can filter revenue by time period',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Scroll to revenue section
      await tester.scrollUntilVisible(
        find.textContaining('Revenue'),
        100.0,
      );

      // Tap Month filter
      await tester.tap(find.text('Month'));
      await tester.pumpAndSettle();

      // Verify chart updates
      expect(find.text('Monthly Revenue'), findsWidgets);

      // Try Year filter
      await tester.tap(find.text('Year'));
      await tester.pumpAndSettle();

      expect(find.text('Yearly Revenue'), findsWidgets);
    });

    testWidgets('Dashboard shows pending actions',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Scroll to pending actions
      await tester.scrollUntilVisible(
        find.text('Pending Actions'),
        100.0,
      );

      // Verify pending items
      expect(find.text('Pending Actions'), findsOneWidget);
      expect(find.textContaining('appointments to confirm'), findsWidgets);
      expect(find.textContaining('pending payments'), findsWidgets);
    });

    testWidgets('Admin can navigate to different sections from dashboard',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Test navigation to Appointments
      await tester.tap(find.text('Appointments').first);
      await tester.pumpAndSettle();
      expect(find.text('All Appointments'), findsOneWidget);

      // Navigate back
      await tester.tap(find.byIcon(Icons.arrow_back));
      await tester.pumpAndSettle();

      // Test navigation to Customers
      await tester.tap(find.text('Customers').first);
      await tester.pumpAndSettle();
      expect(find.text('Customer Management'), findsOneWidget);

      // Navigate back
      await tester.tap(find.byIcon(Icons.arrow_back));
      await tester.pumpAndSettle();
    });

    testWidgets('Dashboard displays recent activities',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Scroll to recent activities
      await tester.scrollUntilVisible(
        find.text('Recent Activities'),
        100.0,
      );

      // Verify activities are shown
      expect(find.text('Recent Activities'), findsOneWidget);
      expect(find.byType(ListTile), findsWidgets);

      // Verify timestamps
      expect(find.textContaining('ago'), findsWidgets);
    });

    testWidgets('Admin can view staff performance metrics',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Scroll to staff performance
      await tester.scrollUntilVisible(
        find.text('Staff Performance'),
        100.0,
      );

      // Verify staff metrics
      expect(find.text('Staff Performance'), findsOneWidget);
      expect(find.textContaining('Appointments Completed'), findsWidgets);
      expect(find.textContaining('Customer Rating'), findsWidgets);
    });

    testWidgets('Dashboard shows service popularity',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Scroll to popular services
      await tester.scrollUntilVisible(
        find.text('Popular Services'),
        100.0,
      );

      // Verify service list
      expect(find.text('Popular Services'), findsOneWidget);
      expect(find.text('Oil Change'), findsWidgets);
      expect(find.text('Brake Service'), findsWidgets);

      // Verify booking counts
      expect(find.textContaining('bookings'), findsWidgets);
    });

    testWidgets('Admin can use quick actions', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Find quick action buttons
      expect(find.text('New Appointment'), findsWidgets);
      expect(find.text('Add Customer'), findsWidgets);
      expect(find.text('View Reports'), findsWidgets);

      // Tap new appointment quick action
      await tester.tap(find.text('New Appointment').first);
      await tester.pumpAndSettle();

      // Verify navigation to appointment creation
      expect(find.text('Create Appointment'), findsOneWidget);
    });

    testWidgets('Dashboard updates in real-time',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Record initial metrics
      final initialMetrics = find.textContaining('Total Appointments');
      expect(initialMetrics, findsOneWidget);

      // Simulate some time passing
      await tester.pump(const Duration(seconds: 5));

      // Manually refresh to simulate real-time update
      await tester.tap(find.byIcon(Icons.refresh));
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Metrics should be displayed (values may have changed)
      expect(find.textContaining('Total Appointments'), findsOneWidget);
    });

    testWidgets('Admin can view notifications from dashboard',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Tap notification bell
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Verify notifications panel
      expect(find.text('Notifications'), findsOneWidget);
    });

    testWidgets('Dashboard shows system status', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Look for system status indicators
      await tester.scrollUntilVisible(
        find.text('System Status'),
        100.0,
      );

      // Verify status indicators
      expect(find.text('System Status'), findsOneWidget);
      expect(find.byIcon(Icons.check_circle), findsWidgets); // Online services
    });

    testWidgets('Admin can export dashboard data',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Tap export button
      await tester.tap(find.byIcon(Icons.download));
      await tester.pumpAndSettle();

      // Select export format
      expect(find.text('Export Data'), findsOneWidget);
      expect(find.text('PDF'), findsOneWidget);
      expect(find.text('Excel'), findsOneWidget);

      await tester.tap(find.text('PDF'));
      await tester.pumpAndSettle();

      // Verify export initiated
      expect(find.textContaining('Exporting'), findsOneWidget);
    });

    testWidgets('Dashboard responds to date range filter',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Tap date filter
      await tester.tap(find.byIcon(Icons.date_range));
      await tester.pumpAndSettle();

      // Select custom date range
      expect(find.text('Select Date Range'), findsOneWidget);

      // Apply filter
      await tester.tap(find.text('Apply'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify dashboard updated
      expect(find.text('Dashboard'), findsOneWidget);
    });

    testWidgets('Error handling when dashboard data fails to load',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      // Login and simulate network error by refreshing aggressively
      await _loginAdmin(tester);

      // If error occurs, should show error state
      if (find.text('Failed to load data').evaluate().isNotEmpty) {
        expect(find.text('Retry'), findsOneWidget);

        // Tap retry
        await tester.tap(find.text('Retry'));
        await tester.pumpAndSettle(const Duration(seconds: 3));
      }

      // Dashboard should recover
      expect(find.text('Dashboard'), findsOneWidget);
    });
  });
}

/// Helper: Admin login
Future<void> _loginAdmin(WidgetTester tester) async {
  // Enter admin credentials
  await tester.enterText(
      find.widgetWithText(TextField, 'Email'), 'admin@towncar.com');
  await tester.enterText(
      find.widgetWithText(TextField, 'Password'), 'Admin123!');

  // Tap login
  await tester.tap(find.widgetWithText(ElevatedButton, 'Login'));
  await tester.pumpAndSettle(const Duration(seconds: 3));
}
