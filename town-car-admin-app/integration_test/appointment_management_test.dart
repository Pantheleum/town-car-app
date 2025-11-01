import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:town_car_admin_app/main.dart' as app;

/// Admin Appointment Management E2E Test
/// Tests: View appointments -> Filter by status -> Update status ->
/// Assign staff -> Add notes -> Complete
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('Admin Appointment Management E2E Test', () {
    testWidgets('Admin can view all appointments',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Navigate to appointments
      await tester.tap(find.text('Appointments'));
      await tester.pumpAndSettle();

      // Verify appointments list
      expect(find.text('All Appointments'), findsOneWidget);
      expect(find.byType(DataTable), findsOneWidget);
    });

    testWidgets('Admin can filter appointments by status',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Navigate to appointments
      await _navigateToAppointments(tester);

      // Tap filter
      await tester.tap(find.byIcon(Icons.filter_list));
      await tester.pumpAndSettle();

      // Select 'Pending' status
      await tester.tap(find.text('Pending'));
      await tester.pumpAndSettle();

      // Verify filtered results
      expect(find.textContaining('Pending'), findsWidgets);

      // Change filter to 'Confirmed'
      await tester.tap(find.byIcon(Icons.filter_list));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Confirmed'));
      await tester.pumpAndSettle();

      expect(find.textContaining('Confirmed'), findsWidgets);
    });

    testWidgets('Admin can filter appointments by date',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToAppointments(tester);

      // Tap date filter
      await tester.tap(find.byIcon(Icons.date_range));
      await tester.pumpAndSettle();

      // Select today
      await tester.tap(find.text('Today'));
      await tester.pumpAndSettle();

      // Verify filtered to today's appointments
      expect(find.text('Today\'s Appointments'), findsWidgets);

      // Try week filter
      await tester.tap(find.byIcon(Icons.date_range));
      await tester.pumpAndSettle();
      await tester.tap(find.text('This Week'));
      await tester.pumpAndSettle();

      expect(find.text('This Week\'s Appointments'), findsWidgets);
    });

    testWidgets('Admin can search appointments', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToAppointments(tester);

      // Tap search
      await tester.tap(find.byIcon(Icons.search));
      await tester.pumpAndSettle();

      // Enter search query
      await tester.enterText(find.byType(TextField), 'John Doe');
      await tester.pumpAndSettle();

      // Verify search results
      expect(find.textContaining('John Doe'), findsWidgets);
    });

    testWidgets('Admin can view appointment details',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToAppointments(tester);

      // Click on first appointment row
      final firstRow = find.byType(DataRow).first;
      await tester.tap(firstRow);
      await tester.pumpAndSettle();

      // Verify details screen
      expect(find.text('Appointment Details'), findsOneWidget);
      expect(find.text('Customer:'), findsOneWidget);
      expect(find.text('Vehicle:'), findsOneWidget);
      expect(find.text('Service:'), findsOneWidget);
      expect(find.text('Status:'), findsOneWidget);
      expect(find.text('Date & Time:'), findsOneWidget);
    });

    testWidgets('Admin can update appointment status',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToAppointments(tester);

      // Open appointment details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Tap update status button
      await tester.tap(find.text('Update Status'));
      await tester.pumpAndSettle();

      // Select new status
      expect(find.text('Change Status'), findsOneWidget);

      await tester.tap(find.text('Confirmed'));
      await tester.pumpAndSettle();

      // Confirm change
      await tester.tap(find.text('Update'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify status updated
      expect(find.text('Status updated successfully'), findsOneWidget);
      expect(find.textContaining('Confirmed'), findsOneWidget);
    });

    testWidgets('Admin can assign staff to appointment',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToAppointments(tester);

      // Open appointment details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Tap assign staff
      await tester.tap(find.text('Assign Staff'));
      await tester.pumpAndSettle();

      // Select staff member
      expect(find.text('Assign Staff Member'), findsOneWidget);

      final staffDropdown = find.byType(DropdownButton<String>);
      await tester.tap(staffDropdown);
      await tester.pumpAndSettle();

      // Select first staff member
      await tester.tap(find.byType(DropdownMenuItem<String>).first);
      await tester.pumpAndSettle();

      // Confirm assignment
      await tester.tap(find.text('Assign'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify staff assigned
      expect(find.text('Staff assigned successfully'), findsOneWidget);
      expect(find.text('Assigned to:'), findsOneWidget);
    });

    testWidgets('Admin can add notes to appointment',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToAppointments(tester);

      // Open appointment details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Scroll to notes section
      await tester.scrollUntilVisible(
        find.text('Admin Notes'),
        100.0,
      );

      // Add note
      final notesField = find.widgetWithText(TextField, 'Add note...');
      await tester.enterText(
          notesField, 'Customer requested extra inspection of brakes');

      // Save note
      await tester.tap(find.byIcon(Icons.send));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify note added
      expect(
          find.text('Customer requested extra inspection of brakes'),
          findsOneWidget);
    });

    testWidgets('Admin can mark appointment as completed',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToAppointments(tester);

      // Open appointment details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Mark as completed
      await tester.tap(find.text('Mark as Completed'));
      await tester.pumpAndSettle();

      // Confirm completion
      expect(find.text('Mark Appointment as Completed?'), findsOneWidget);
      await tester.tap(find.text('Yes, Complete'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify completion
      expect(find.text('Appointment marked as completed'), findsOneWidget);
      expect(find.text('Status: Completed'), findsOneWidget);
    });

    testWidgets('Admin can cancel appointment', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToAppointments(tester);

      // Open appointment details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Cancel appointment
      await tester.tap(find.text('Cancel Appointment'));
      await tester.pumpAndSettle();

      // Enter cancellation reason
      expect(find.text('Cancel Appointment'), findsOneWidget);
      await tester.enterText(
          find.widgetWithText(TextField, 'Reason'),
          'Customer no-show');

      // Confirm cancellation
      await tester.tap(find.text('Yes, Cancel'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify cancellation
      expect(find.text('Appointment cancelled'), findsOneWidget);
      expect(find.text('Status: Cancelled'), findsOneWidget);
    });

    testWidgets('Admin can reschedule appointment',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToAppointments(tester);

      // Open appointment details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Reschedule
      await tester.tap(find.text('Reschedule'));
      await tester.pumpAndSettle();

      // Select new date
      final dateField = find.widgetWithText(TextField, 'Select Date');
      await tester.tap(dateField);
      await tester.pumpAndSettle();

      // Pick tomorrow
      final tomorrow = DateTime.now().add(const Duration(days: 1)).day;
      await tester.tap(find.text(tomorrow.toString()));
      await tester.pumpAndSettle();
      await tester.tap(find.text('OK'));
      await tester.pumpAndSettle();

      // Select new time
      await tester.tap(find.text('2:00 PM').first);
      await tester.pumpAndSettle();

      // Confirm reschedule
      await tester.tap(find.text('Confirm Reschedule'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify rescheduled
      expect(find.text('Appointment rescheduled'), findsOneWidget);
    });

    testWidgets('Admin can create new appointment for customer',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToAppointments(tester);

      // Tap create new
      await tester.tap(find.byIcon(Icons.add));
      await tester.pumpAndSettle();

      // Fill appointment form
      expect(find.text('Create Appointment'), findsOneWidget);

      // Select customer
      final customerDropdown =
          find.widgetWithText(DropdownButton<String>, 'Select Customer');
      await tester.tap(customerDropdown);
      await tester.pumpAndSettle();
      await tester.tap(find.byType(DropdownMenuItem<String>).first);
      await tester.pumpAndSettle();

      // Select vehicle
      final vehicleDropdown =
          find.widgetWithText(DropdownButton<String>, 'Select Vehicle');
      await tester.tap(vehicleDropdown);
      await tester.pumpAndSettle();
      await tester.tap(find.byType(DropdownMenuItem<String>).first);
      await tester.pumpAndSettle();

      // Select service
      final serviceDropdown =
          find.widgetWithText(DropdownButton<String>, 'Select Service');
      await tester.tap(serviceDropdown);
      await tester.pumpAndSettle();
      await tester.tap(find.byType(DropdownMenuItem<String>).first);
      await tester.pumpAndSettle();

      // Select date and time
      // (simplified for test)

      // Create appointment
      await tester.tap(find.widgetWithText(ElevatedButton, 'Create'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify created
      expect(find.text('Appointment created successfully'), findsOneWidget);
    });

    testWidgets('Admin can bulk update appointment statuses',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToAppointments(tester);

      // Select multiple appointments
      await tester.tap(find.byType(Checkbox).first);
      await tester.pumpAndSettle();
      await tester.tap(find.byType(Checkbox).at(1));
      await tester.pumpAndSettle();

      // Tap bulk actions
      await tester.tap(find.text('Bulk Actions'));
      await tester.pumpAndSettle();

      // Select update status
      await tester.tap(find.text('Update Status'));
      await tester.pumpAndSettle();

      // Select new status
      await tester.tap(find.text('Confirmed'));
      await tester.pumpAndSettle();

      // Confirm
      await tester.tap(find.text('Apply to Selected'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify bulk update
      expect(find.text('2 appointments updated'), findsOneWidget);
    });

    testWidgets('Admin can export appointments list',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToAppointments(tester);

      // Tap export
      await tester.tap(find.byIcon(Icons.download));
      await tester.pumpAndSettle();

      // Select format
      expect(find.text('Export Appointments'), findsOneWidget);
      await tester.tap(find.text('Excel'));
      await tester.pumpAndSettle();

      // Verify export started
      expect(find.textContaining('Exporting'), findsOneWidget);
    });

    testWidgets('Admin can view customer history from appointment',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToAppointments(tester);

      // Open appointment details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Tap view customer
      await tester.tap(find.text('View Customer'));
      await tester.pumpAndSettle();

      // Verify customer details shown
      expect(find.text('Customer Details'), findsOneWidget);
      expect(find.text('Appointment History'), findsOneWidget);
    });

    testWidgets('Admin receives notification for new appointment',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Check notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Should see new appointment notifications
      expect(find.textContaining('New appointment'), findsWidgets);
    });

    testWidgets('Pagination works for large appointment lists',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToAppointments(tester);

      // Scroll to bottom to trigger pagination
      await tester.scrollUntilVisible(
        find.text('Load More'),
        100.0,
        scrollable: find.byType(Scrollable).first,
      );

      // Tap load more
      await tester.tap(find.text('Load More'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify more items loaded
      expect(find.byType(DataRow), findsWidgets);
    });
  });
}

/// Helper: Admin login
Future<void> _loginAdmin(WidgetTester tester) async {
  await tester.enterText(
      find.widgetWithText(TextField, 'Email'), 'admin@towncar.com');
  await tester.enterText(
      find.widgetWithText(TextField, 'Password'), 'Admin123!');
  await tester.tap(find.widgetWithText(ElevatedButton, 'Login'));
  await tester.pumpAndSettle(const Duration(seconds: 3));
}

/// Helper: Navigate to appointments
Future<void> _navigateToAppointments(WidgetTester tester) async {
  await tester.tap(find.text('Appointments'));
  await tester.pumpAndSettle();
}
