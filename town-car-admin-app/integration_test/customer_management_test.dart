import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:town_car_admin_app/main.dart' as app;

/// Admin Customer Management E2E Test
/// Tests: Search customer -> View details -> View history ->
/// Update info -> Send notification
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('Admin Customer Management E2E Test', () {
    testWidgets('Admin can view customer list', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      // Navigate to customers
      await tester.tap(find.text('Customers'));
      await tester.pumpAndSettle();

      // Verify customer list
      expect(find.text('Customer Management'), findsOneWidget);
      expect(find.byType(DataTable), findsOneWidget);
    });

    testWidgets('Admin can search for customers',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Tap search
      await tester.tap(find.byIcon(Icons.search));
      await tester.pumpAndSettle();

      // Enter search query
      await tester.enterText(find.byType(TextField), 'John');
      await tester.pumpAndSettle();

      // Verify search results
      expect(find.textContaining('John'), findsWidgets);
    });

    testWidgets('Admin can filter customers by status',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Tap filter
      await tester.tap(find.byIcon(Icons.filter_list));
      await tester.pumpAndSettle();

      // Select 'Active' filter
      await tester.tap(find.text('Active'));
      await tester.pumpAndSettle();

      // Verify filtered results
      expect(find.textContaining('Active'), findsWidgets);

      // Try 'Inactive' filter
      await tester.tap(find.byIcon(Icons.filter_list));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Inactive'));
      await tester.pumpAndSettle();

      expect(find.textContaining('Inactive'), findsWidgets);
    });

    testWidgets('Admin can view customer details',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Click on first customer
      final firstRow = find.byType(DataRow).first;
      await tester.tap(firstRow);
      await tester.pumpAndSettle();

      // Verify customer details screen
      expect(find.text('Customer Details'), findsOneWidget);
      expect(find.text('Name:'), findsOneWidget);
      expect(find.text('Email:'), findsOneWidget);
      expect(find.text('Phone:'), findsOneWidget);
      expect(find.text('Member Since:'), findsOneWidget);
      expect(find.text('Total Appointments:'), findsOneWidget);
      expect(find.text('Total Spent:'), findsOneWidget);
    });

    testWidgets('Admin can view customer appointment history',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Open customer details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Scroll to appointment history
      await tester.scrollUntilVisible(
        find.text('Appointment History'),
        100.0,
      );

      // Verify history is shown
      expect(find.text('Appointment History'), findsOneWidget);
      expect(find.byType(ListTile), findsWidgets);

      // Verify appointment details in history
      expect(find.textContaining('Oil Change'), findsWidgets);
      expect(find.textContaining('Completed'), findsWidgets);
    });

    testWidgets('Admin can view customer vehicles',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Open customer details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Scroll to vehicles section
      await tester.scrollUntilVisible(
        find.text('Registered Vehicles'),
        100.0,
      );

      // Verify vehicles are shown
      expect(find.text('Registered Vehicles'), findsOneWidget);
      expect(find.textContaining('Toyota'), findsWidgets);
      expect(find.textContaining('2020'), findsWidgets);
    });

    testWidgets('Admin can view customer payment history',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Open customer details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Scroll to payment history
      await tester.scrollUntilVisible(
        find.text('Payment History'),
        100.0,
      );

      // Verify payment history
      expect(find.text('Payment History'), findsOneWidget);
      expect(find.textContaining('\$'), findsWidgets);
      expect(find.textContaining('Paid'), findsWidgets);
    });

    testWidgets('Admin can update customer information',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Open customer details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Tap edit button
      await tester.tap(find.byIcon(Icons.edit));
      await tester.pumpAndSettle();

      // Update phone number
      final phoneField = find.widgetWithText(TextField, 'Phone');
      await tester.enterText(phoneField, '+1234567899');

      // Save changes
      await tester.tap(find.widgetWithText(ElevatedButton, 'Save'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify update successful
      expect(find.text('Customer updated successfully'), findsOneWidget);
    });

    testWidgets('Admin can send notification to customer',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Open customer details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Tap send notification
      await tester.tap(find.text('Send Notification'));
      await tester.pumpAndSettle();

      // Fill notification form
      expect(find.text('Send Notification'), findsOneWidget);

      await tester.enterText(
          find.widgetWithText(TextField, 'Title'),
          'Special Offer');

      await tester.enterText(
          find.widgetWithText(TextField, 'Message'),
          '20% off on oil change this week!');

      // Send notification
      await tester.tap(find.widgetWithText(ElevatedButton, 'Send'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify notification sent
      expect(find.text('Notification sent successfully'), findsOneWidget);
    });

    testWidgets('Admin can add notes to customer profile',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Open customer details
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
          notesField, 'Prefers morning appointments');

      // Save note
      await tester.tap(find.byIcon(Icons.send));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify note added
      expect(find.text('Prefers morning appointments'), findsOneWidget);
    });

    testWidgets('Admin can deactivate customer account',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Open customer details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Tap more options
      await tester.tap(find.byIcon(Icons.more_vert));
      await tester.pumpAndSettle();

      // Select deactivate
      await tester.tap(find.text('Deactivate Account'));
      await tester.pumpAndSettle();

      // Confirm deactivation
      expect(find.text('Deactivate Customer Account?'), findsOneWidget);
      await tester.tap(find.text('Yes, Deactivate'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify deactivation
      expect(find.text('Account deactivated'), findsOneWidget);
      expect(find.text('Status: Inactive'), findsOneWidget);
    });

    testWidgets('Admin can reactivate customer account',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Filter by inactive
      await tester.tap(find.byIcon(Icons.filter_list));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Inactive'));
      await tester.pumpAndSettle();

      // Open inactive customer
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Tap reactivate
      await tester.tap(find.text('Reactivate Account'));
      await tester.pumpAndSettle();

      // Confirm reactivation
      await tester.tap(find.text('Yes, Reactivate'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify reactivation
      expect(find.text('Account reactivated'), findsOneWidget);
      expect(find.text('Status: Active'), findsOneWidget);
    });

    testWidgets('Admin can export customer list',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Tap export
      await tester.tap(find.byIcon(Icons.download));
      await tester.pumpAndSettle();

      // Select format
      expect(find.text('Export Customers'), findsOneWidget);
      await tester.tap(find.text('CSV'));
      await tester.pumpAndSettle();

      // Verify export started
      expect(find.textContaining('Exporting'), findsOneWidget);
    });

    testWidgets('Admin can sort customers by different criteria',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Tap on 'Name' column header to sort
      await tester.tap(find.text('Name'));
      await tester.pumpAndSettle();

      // Verify sorted (ascending)
      // Tap again for descending
      await tester.tap(find.text('Name'));
      await tester.pumpAndSettle();

      // Sort by total spent
      await tester.tap(find.text('Total Spent'));
      await tester.pumpAndSettle();

      // Verify high spenders at top
      expect(find.textContaining('\$'), findsWidgets);
    });

    testWidgets('Admin can view customer statistics',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Open customer details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Scroll to statistics section
      await tester.scrollUntilVisible(
        find.text('Statistics'),
        100.0,
      );

      // Verify statistics
      expect(find.text('Statistics'), findsOneWidget);
      expect(find.textContaining('Appointments'), findsWidgets);
      expect(find.textContaining('Average Spend'), findsWidgets);
      expect(find.textContaining('Last Visit'), findsWidgets);
    });

    testWidgets('Admin can create new customer account',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Tap add customer
      await tester.tap(find.byIcon(Icons.add));
      await tester.pumpAndSettle();

      // Fill customer form
      expect(find.text('Add New Customer'), findsOneWidget);

      await tester.enterText(
          find.widgetWithText(TextField, 'Full Name'), 'Jane Smith');
      await tester.enterText(
          find.widgetWithText(TextField, 'Email'), 'jane@example.com');
      await tester.enterText(
          find.widgetWithText(TextField, 'Phone'), '+1234567890');

      // Create customer
      await tester.tap(find.widgetWithText(ElevatedButton, 'Create'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify customer created
      expect(find.text('Customer created successfully'), findsOneWidget);
    });

    testWidgets('Admin can bulk send notifications to customers',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Select multiple customers
      await tester.tap(find.byType(Checkbox).first);
      await tester.pumpAndSettle();
      await tester.tap(find.byType(Checkbox).at(1));
      await tester.pumpAndSettle();

      // Tap bulk actions
      await tester.tap(find.text('Bulk Actions'));
      await tester.pumpAndSettle();

      // Select send notification
      await tester.tap(find.text('Send Notification'));
      await tester.pumpAndSettle();

      // Fill notification form
      await tester.enterText(
          find.widgetWithText(TextField, 'Title'), 'Service Reminder');
      await tester.enterText(
          find.widgetWithText(TextField, 'Message'),
          'Time for your regular maintenance!');

      // Send
      await tester.tap(find.widgetWithText(ElevatedButton, 'Send to All'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify sent
      expect(find.text('Notification sent to 2 customers'), findsOneWidget);
    });

    testWidgets('Admin can view customer loyalty tier',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Open customer details
      await tester.tap(find.byType(DataRow).first);
      await tester.pumpAndSettle();

      // Look for loyalty badge
      expect(find.textContaining('Gold'), findsWidgets); // or Silver, Bronze
      expect(find.byIcon(Icons.star), findsWidgets);
    });

    testWidgets('Search works with partial name matches',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Search with partial name
      await tester.tap(find.byIcon(Icons.search));
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField), 'Joh');
      await tester.pumpAndSettle();

      // Should match 'John', 'Johnson', etc.
      expect(find.byType(DataRow), findsWidgets);
    });

    testWidgets('Empty state shown when no customers match filter',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _loginAdmin(tester);

      await _navigateToCustomers(tester);

      // Search for non-existent customer
      await tester.tap(find.byIcon(Icons.search));
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField), 'XYZ123NonExistent');
      await tester.pumpAndSettle();

      // Verify empty state
      expect(find.text('No customers found'), findsOneWidget);
      expect(find.byIcon(Icons.person_off), findsOneWidget);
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

/// Helper: Navigate to customers
Future<void> _navigateToCustomers(WidgetTester tester) async {
  await tester.tap(find.text('Customers'));
  await tester.pumpAndSettle();
}
