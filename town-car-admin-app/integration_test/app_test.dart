import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:town_car_admin_app/main.dart' as app;

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('Admin App E2E Tests', () {
    testWidgets('Admin Login and Dashboard', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Login as admin
      final emailField = find.byType(TextField).first;
      final passwordField = find.byType(TextField).last;

      await tester.enterText(emailField, 'admin@towncar.com');
      await tester.enterText(passwordField, 'Admin@123456');
      await tester.pumpAndSettle();

      // Tap login button
      final loginButton = find.widgetWithText(ElevatedButton, 'Login');
      if (loginButton.evaluate().isNotEmpty) {
        await tester.tap(loginButton);
        await tester.pumpAndSettle(const Duration(seconds: 3));
      }

      // Verify dashboard is displayed
      expect(
        find.text('Dashboard'),
        findsOneWidget,
        reason: 'Should be on dashboard screen',
      );

      // Verify key metrics are displayed
      expect(
        find.textContaining('Appointments'),
        findsWidgets,
        reason: 'Should show appointment metrics',
      );

      expect(
        find.textContaining('Revenue'),
        findsWidgets,
        reason: 'Should show revenue metrics',
      );
    }, timeout: const Timeout(Duration(minutes: 2)));

    testWidgets('View and Manage Appointments', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to appointments
      final appointmentsTab = find.byIcon(Icons.calendar_today);
      if (appointmentsTab.evaluate().isNotEmpty) {
        await tester.tap(appointmentsTab);
        await tester.pumpAndSettle();
      }

      // Verify appointments list loaded
      expect(
        find.text('Appointments'),
        findsWidgets,
        reason: 'Should be on appointments screen',
      );

      // Filter by status
      final filterChip = find.text('Pending');
      if (filterChip.evaluate().isNotEmpty) {
        await tester.tap(filterChip);
        await tester.pumpAndSettle();
      }

      // Tap on first appointment
      final appointmentCard = find.byType(Card).first;
      if (appointmentCard.evaluate().isNotEmpty) {
        await tester.tap(appointmentCard);
        await tester.pumpAndSettle();

        // Verify appointment details shown
        expect(
          find.text('Appointment Details'),
          findsOneWidget,
          reason: 'Should show appointment details',
        );
      }
    });

    testWidgets('Update Appointment Status', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to appointments
      final appointmentsTab = find.byIcon(Icons.calendar_today);
      if (appointmentsTab.evaluate().isNotEmpty) {
        await tester.tap(appointmentsTab);
        await tester.pumpAndSettle();
      }

      // Tap on first pending appointment
      final appointmentCard = find.byType(Card).first;
      if (appointmentCard.evaluate().isNotEmpty) {
        await tester.tap(appointmentCard);
        await tester.pumpAndSettle();
      }

      // Find status dropdown
      final statusDropdown = find.byType(DropdownButton<String>);
      if (statusDropdown.evaluate().isNotEmpty) {
        await tester.tap(statusDropdown.first);
        await tester.pumpAndSettle();

        // Select "Confirmed" status
        final confirmedOption = find.text('Confirmed').last;
        if (confirmedOption.evaluate().isNotEmpty) {
          await tester.tap(confirmedOption);
          await tester.pumpAndSettle();
        }
      }

      // Save status change
      final saveButton = find.widgetWithText(ElevatedButton, 'Update Status');
      if (saveButton.evaluate().isNotEmpty) {
        await tester.tap(saveButton);
        await tester.pumpAndSettle(const Duration(seconds: 2));
      }

      // Verify success message
      expect(
        find.textContaining('updated'),
        findsWidgets,
        reason: 'Should show update confirmation',
      );
    });

    testWidgets('Assign Staff to Appointment', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to appointments
      final appointmentsTab = find.byIcon(Icons.calendar_today);
      if (appointmentsTab.evaluate().isNotEmpty) {
        await tester.tap(appointmentsTab);
        await tester.pumpAndSettle();
      }

      // Open appointment details
      final appointmentCard = find.byType(Card).first;
      if (appointmentCard.evaluate().isNotEmpty) {
        await tester.tap(appointmentCard);
        await tester.pumpAndSettle();
      }

      // Tap assign staff button
      final assignButton = find.text('Assign Staff');
      if (assignButton.evaluate().isNotEmpty) {
        await tester.tap(assignButton);
        await tester.pumpAndSettle();

        // Select first staff member from dialog
        final staffOption = find.byType(ListTile).first;
        if (staffOption.evaluate().isNotEmpty) {
          await tester.tap(staffOption);
          await tester.pumpAndSettle();
        }

        // Confirm assignment
        final confirmButton = find.text('Assign');
        if (confirmButton.evaluate().isNotEmpty) {
          await tester.tap(confirmButton);
          await tester.pumpAndSettle(const Duration(seconds: 2));
        }
      }
    });

    testWidgets('Create New Service', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to services
      final servicesTab = find.byIcon(Icons.build);
      if (servicesTab.evaluate().isNotEmpty) {
        await tester.tap(servicesTab);
        await tester.pumpAndSettle();
      }

      // Tap add service button
      final addButton = find.byIcon(Icons.add);
      if (addButton.evaluate().isNotEmpty) {
        await tester.tap(addButton);
        await tester.pumpAndSettle();
      }

      // Fill service form
      final nameField = find.widgetWithText(TextField, 'Service Name');
      if (nameField.evaluate().isNotEmpty) {
        await tester.enterText(nameField, 'Test Service');
        await tester.pumpAndSettle();
      }

      final descriptionField = find.widgetWithText(TextField, 'Description');
      if (descriptionField.evaluate().isNotEmpty) {
        await tester.enterText(descriptionField, 'This is a test service');
        await tester.pumpAndSettle();
      }

      final priceField = find.widgetWithText(TextField, 'Price');
      if (priceField.evaluate().isNotEmpty) {
        await tester.enterText(priceField, '99.99');
        await tester.pumpAndSettle();
      }

      final durationField = find.widgetWithText(TextField, 'Duration');
      if (durationField.evaluate().isNotEmpty) {
        await tester.enterText(durationField, '60');
        await tester.pumpAndSettle();
      }

      // Save service
      final saveButton = find.widgetWithText(ElevatedButton, 'Create Service');
      if (saveButton.evaluate().isNotEmpty) {
        await tester.tap(saveButton);
        await tester.pumpAndSettle(const Duration(seconds: 2));
      }

      // Verify service created
      expect(
        find.textContaining('created'),
        findsWidgets,
        reason: 'Should show creation confirmation',
      );
    });

    testWidgets('Update Service Details', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to services
      final servicesTab = find.byIcon(Icons.build);
      if (servicesTab.evaluate().isNotEmpty) {
        await tester.tap(servicesTab);
        await tester.pumpAndSettle();
      }

      // Tap on first service
      final serviceCard = find.byType(Card).first;
      if (serviceCard.evaluate().isNotEmpty) {
        await tester.tap(serviceCard);
        await tester.pumpAndSettle();
      }

      // Tap edit button
      final editButton = find.byIcon(Icons.edit);
      if (editButton.evaluate().isNotEmpty) {
        await tester.tap(editButton);
        await tester.pumpAndSettle();
      }

      // Update price
      final priceField = find.widgetWithText(TextField, 'Price');
      if (priceField.evaluate().isNotEmpty) {
        await tester.enterText(priceField, '149.99');
        await tester.pumpAndSettle();
      }

      // Save changes
      final saveButton = find.widgetWithText(ElevatedButton, 'Save Changes');
      if (saveButton.evaluate().isNotEmpty) {
        await tester.tap(saveButton);
        await tester.pumpAndSettle(const Duration(seconds: 2));
      }
    });

    testWidgets('View User Management', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to users
      final usersTab = find.byIcon(Icons.people);
      if (usersTab.evaluate().isNotEmpty) {
        await tester.tap(usersTab);
        await tester.pumpAndSettle();
      }

      // Verify users list loaded
      expect(
        find.text('Users'),
        findsWidgets,
        reason: 'Should be on users screen',
      );

      // Search for user
      final searchField = find.byType(TextField).first;
      if (searchField.evaluate().isNotEmpty) {
        await tester.enterText(searchField, 'test');
        await tester.pumpAndSettle(const Duration(seconds: 1));
      }

      // Tap on first user
      final userCard = find.byType(Card).first;
      if (userCard.evaluate().isNotEmpty) {
        await tester.tap(userCard);
        await tester.pumpAndSettle();

        // Verify user details shown
        expect(
          find.text('User Details'),
          findsOneWidget,
          reason: 'Should show user details',
        );
      }
    });

    testWidgets('Update User Role', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to users and open user details
      final usersTab = find.byIcon(Icons.people);
      if (usersTab.evaluate().isNotEmpty) {
        await tester.tap(usersTab);
        await tester.pumpAndSettle();
      }

      // Open first user
      final userCard = find.byType(Card).first;
      if (userCard.evaluate().isNotEmpty) {
        await tester.tap(userCard);
        await tester.pumpAndSettle();
      }

      // Find role dropdown
      final roleDropdown = find.byType(DropdownButton<String>);
      if (roleDropdown.evaluate().isNotEmpty) {
        await tester.tap(roleDropdown.first);
        await tester.pumpAndSettle();

        // Select staff role
        final staffRole = find.text('Staff').last;
        if (staffRole.evaluate().isNotEmpty) {
          await tester.tap(staffRole);
          await tester.pumpAndSettle();
        }
      }

      // Save role change
      final saveButton = find.widgetWithText(ElevatedButton, 'Update Role');
      if (saveButton.evaluate().isNotEmpty) {
        await tester.tap(saveButton);
        await tester.pumpAndSettle(const Duration(seconds: 2));
      }
    });

    testWidgets('View Revenue Analytics', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to analytics/reports
      final reportsTab = find.byIcon(Icons.analytics);
      if (reportsTab.evaluate().isNotEmpty) {
        await tester.tap(reportsTab);
        await tester.pumpAndSettle();
      }

      // Verify charts are displayed
      expect(
        find.text('Revenue Analytics'),
        findsWidgets,
        reason: 'Should show revenue analytics',
      );

      // Change date range
      final dateRangeButton = find.text('Last 30 Days');
      if (dateRangeButton.evaluate().isNotEmpty) {
        await tester.tap(dateRangeButton);
        await tester.pumpAndSettle();

        // Select different range
        final last7DaysOption = find.text('Last 7 Days');
        if (last7DaysOption.evaluate().isNotEmpty) {
          await tester.tap(last7DaysOption);
          await tester.pumpAndSettle(const Duration(seconds: 2));
        }
      }
    });

    testWidgets('Generate Report', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to reports
      final reportsTab = find.byIcon(Icons.analytics);
      if (reportsTab.evaluate().isNotEmpty) {
        await tester.tap(reportsTab);
        await tester.pumpAndSettle();
      }

      // Tap generate report button
      final generateButton = find.text('Generate Report');
      if (generateButton.evaluate().isNotEmpty) {
        await tester.tap(generateButton);
        await tester.pumpAndSettle();

        // Select report type
        final monthlyReportOption = find.text('Monthly Report');
        if (monthlyReportOption.evaluate().isNotEmpty) {
          await tester.tap(monthlyReportOption);
          await tester.pumpAndSettle();
        }

        // Confirm generation
        final confirmButton = find.text('Generate');
        if (confirmButton.evaluate().isNotEmpty) {
          await tester.tap(confirmButton);
          await tester.pumpAndSettle(const Duration(seconds: 3));
        }
      }
    });

    testWidgets('Manage Business Hours', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to settings
      final settingsTab = find.byIcon(Icons.settings);
      if (settingsTab.evaluate().isNotEmpty) {
        await tester.tap(settingsTab);
        await tester.pumpAndSettle();
      }

      // Find business hours section
      final businessHoursButton = find.text('Business Hours');
      if (businessHoursButton.evaluate().isNotEmpty) {
        await tester.tap(businessHoursButton);
        await tester.pumpAndSettle();
      }

      // Toggle day open/closed
      final mondaySwitch = find.byType(Switch).first;
      if (mondaySwitch.evaluate().isNotEmpty) {
        await tester.tap(mondaySwitch);
        await tester.pumpAndSettle();
      }

      // Save changes
      final saveButton = find.widgetWithText(ElevatedButton, 'Save Hours');
      if (saveButton.evaluate().isNotEmpty) {
        await tester.tap(saveButton);
        await tester.pumpAndSettle(const Duration(seconds: 2));
      }
    });

    testWidgets('Send Broadcast Notification', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to notifications
      final notificationsTab = find.byIcon(Icons.notifications);
      if (notificationsTab.evaluate().isNotEmpty) {
        await tester.tap(notificationsTab);
        await tester.pumpAndSettle();
      }

      // Tap send notification button
      final sendButton = find.byIcon(Icons.send);
      if (sendButton.evaluate().isNotEmpty) {
        await tester.tap(sendButton);
        await tester.pumpAndSettle();
      }

      // Fill notification form
      final titleField = find.widgetWithText(TextField, 'Title');
      if (titleField.evaluate().isNotEmpty) {
        await tester.enterText(titleField, 'Test Notification');
        await tester.pumpAndSettle();
      }

      final messageField = find.widgetWithText(TextField, 'Message');
      if (messageField.evaluate().isNotEmpty) {
        await tester.enterText(messageField, 'This is a test message');
        await tester.pumpAndSettle();
      }

      // Select target audience
      final audienceDropdown = find.byType(DropdownButton<String>);
      if (audienceDropdown.evaluate().isNotEmpty) {
        await tester.tap(audienceDropdown.first);
        await tester.pumpAndSettle();

        final customersOption = find.text('All Customers').last;
        if (customersOption.evaluate().isNotEmpty) {
          await tester.tap(customersOption);
          await tester.pumpAndSettle();
        }
      }

      // Send notification
      final sendNotificationButton = find.widgetWithText(ElevatedButton, 'Send');
      if (sendNotificationButton.evaluate().isNotEmpty) {
        await tester.tap(sendNotificationButton);
        await tester.pumpAndSettle(const Duration(seconds: 2));
      }
    });

    testWidgets('View Payment History', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to payments
      final paymentsTab = find.byIcon(Icons.payment);
      if (paymentsTab.evaluate().isNotEmpty) {
        await tester.tap(paymentsTab);
        await tester.pumpAndSettle();
      }

      // Verify payments list loaded
      expect(
        find.text('Payments'),
        findsWidgets,
        reason: 'Should be on payments screen',
      );

      // Filter by status
      final completedFilter = find.text('Completed');
      if (completedFilter.evaluate().isNotEmpty) {
        await tester.tap(completedFilter);
        await tester.pumpAndSettle();
      }

      // Tap on first payment
      final paymentCard = find.byType(Card).first;
      if (paymentCard.evaluate().isNotEmpty) {
        await tester.tap(paymentCard);
        await tester.pumpAndSettle();

        // Verify payment details shown
        expect(
          find.text('Payment Details'),
          findsOneWidget,
          reason: 'Should show payment details',
        );
      }
    });

    testWidgets('Process Refund', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to payments and open payment details
      final paymentsTab = find.byIcon(Icons.payment);
      if (paymentsTab.evaluate().isNotEmpty) {
        await tester.tap(paymentsTab);
        await tester.pumpAndSettle();
      }

      // Open completed payment
      final paymentCard = find.byType(Card).first;
      if (paymentCard.evaluate().isNotEmpty) {
        await tester.tap(paymentCard);
        await tester.pumpAndSettle();
      }

      // Tap refund button
      final refundButton = find.text('Refund');
      if (refundButton.evaluate().isNotEmpty) {
        await tester.tap(refundButton);
        await tester.pumpAndSettle();

        // Enter refund amount
        final amountField = find.widgetWithText(TextField, 'Amount');
        if (amountField.evaluate().isNotEmpty) {
          await tester.enterText(amountField, '50.00');
          await tester.pumpAndSettle();
        }

        // Enter reason
        final reasonField = find.widgetWithText(TextField, 'Reason');
        if (reasonField.evaluate().isNotEmpty) {
          await tester.enterText(reasonField, 'Test refund');
          await tester.pumpAndSettle();
        }

        // Confirm refund
        final confirmButton = find.text('Process Refund');
        if (confirmButton.evaluate().isNotEmpty) {
          await tester.tap(confirmButton);
          await tester.pumpAndSettle(const Duration(seconds: 2));
        }
      }
    });

    testWidgets('Admin Logout', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to settings/profile
      final settingsTab = find.byIcon(Icons.settings);
      if (settingsTab.evaluate().isNotEmpty) {
        await tester.tap(settingsTab);
        await tester.pumpAndSettle();
      }

      // Scroll to logout button
      await tester.drag(find.byType(ListView), const Offset(0, -300));
      await tester.pumpAndSettle();

      // Tap logout
      final logoutButton = find.text('Logout');
      if (logoutButton.evaluate().isNotEmpty) {
        await tester.tap(logoutButton);
        await tester.pumpAndSettle();

        // Confirm logout
        final confirmButton = find.text('Logout');
        if (confirmButton.evaluate().isNotEmpty) {
          await tester.tap(confirmButton.last);
          await tester.pumpAndSettle(const Duration(seconds: 2));
        }

        // Verify back on login screen
        expect(
          find.text('Admin Login'),
          findsWidgets,
          reason: 'Should be back on login screen',
        );
      }
    });
  });
}
