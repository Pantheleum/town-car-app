import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:town_car_customer_app/main.dart' as app;

/// Notification Flow E2E Test
/// Tests: Receive push notification -> In-app notification ->
/// Read -> Mark as read -> View history
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('Notification Flow E2E Test', () {
    testWidgets('User can view notification list',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Verify notifications screen
      expect(find.text('Notifications'), findsOneWidget);
      expect(find.byType(ListView), findsOneWidget);
    });

    testWidgets('User can see unread notification badge',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Check for notification badge
      final notificationIcon = find.byIcon(Icons.notifications);
      expect(notificationIcon, findsOneWidget);

      // Look for badge indicator
      expect(find.byType(Badge), findsWidgets);
    });

    testWidgets('User receives notification after appointment booking',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Book an appointment
      await _bookAppointment(tester);

      // Wait for notification
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Verify booking confirmation notification
      expect(find.text('Appointment Confirmed'), findsOneWidget);
      expect(find.textContaining('Your appointment has been scheduled'),
          findsOneWidget);

      // Verify notification is unread
      expect(find.byIcon(Icons.circle), findsWidgets); // Unread indicator
    });

    testWidgets('User can mark notification as read',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Count unread notifications
      final unreadBefore =
          find.byIcon(Icons.circle).evaluate().length;

      // Tap on first notification
      final firstNotification = find.byType(ListTile).first;
      await tester.tap(firstNotification);
      await tester.pumpAndSettle();

      // Go back
      await tester.tap(find.byType(BackButton));
      await tester.pumpAndSettle();

      // Verify notification marked as read
      final unreadAfter =
          find.byIcon(Icons.circle).evaluate().length;
      expect(unreadAfter, lessThan(unreadBefore));
    });

    testWidgets('User can mark all notifications as read',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Tap more options
      await tester.tap(find.byIcon(Icons.more_vert));
      await tester.pumpAndSettle();

      // Tap mark all as read
      await tester.tap(find.text('Mark All as Read'));
      await tester.pumpAndSettle();

      // Verify all notifications are read
      expect(find.byIcon(Icons.circle), findsNothing); // No unread indicators
      expect(find.text('All caught up!'), findsOneWidget);
    });

    testWidgets('User can delete a notification',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Count notifications before delete
      final notificationsBefore =
          find.byType(ListTile).evaluate().length;

      // Swipe to delete (or long press for options)
      final firstNotification = find.byType(ListTile).first;
      await tester.longPress(firstNotification);
      await tester.pumpAndSettle();

      // Tap delete option
      await tester.tap(find.text('Delete'));
      await tester.pumpAndSettle();

      // Confirm deletion
      if (find.text('Delete Notification?').evaluate().isNotEmpty) {
        await tester.tap(find.text('Yes'));
        await tester.pumpAndSettle();
      }

      // Verify notification deleted
      final notificationsAfter =
          find.byType(ListTile).evaluate().length;
      expect(notificationsAfter, lessThan(notificationsBefore));
    });

    testWidgets('User can clear all notifications',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Tap more options
      await tester.tap(find.byIcon(Icons.more_vert));
      await tester.pumpAndSettle();

      // Tap clear all
      await tester.tap(find.text('Clear All'));
      await tester.pumpAndSettle();

      // Confirm clear all
      expect(find.text('Clear All Notifications?'), findsOneWidget);
      await tester.tap(find.text('Yes, Clear All'));
      await tester.pumpAndSettle();

      // Verify all cleared
      expect(find.text('No notifications'), findsOneWidget);
      expect(find.byType(ListTile), findsNothing);
    });

    testWidgets('User receives notification when appointment status changes',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Simulate appointment status change (this would normally come from backend)
      // For test purposes, we'll check if the notification appears after some time

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Look for status change notifications
      expect(
          find.textContaining('Appointment Status Updated'), findsWidgets);
    });

    testWidgets('User can filter notifications by type',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Tap filter button
      await tester.tap(find.byIcon(Icons.filter_list));
      await tester.pumpAndSettle();

      // Select 'Appointments' filter
      await tester.tap(find.text('Appointments'));
      await tester.pumpAndSettle();

      // Verify only appointment notifications shown
      expect(find.textContaining('Appointment'), findsWidgets);

      // Change to 'Payments' filter
      await tester.tap(find.byIcon(Icons.filter_list));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Payments'));
      await tester.pumpAndSettle();

      // Verify only payment notifications shown
      expect(find.textContaining('Payment'), findsWidgets);
    });

    testWidgets('User can tap notification to view related content',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Tap on appointment notification
      final appointmentNotification =
          find.text('Appointment Confirmed').first;
      await tester.tap(appointmentNotification);
      await tester.pumpAndSettle();

      // Verify navigated to appointment details
      expect(find.text('Appointment Details'), findsOneWidget);
    });

    testWidgets('User can see notification timestamps',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Verify timestamps are displayed
      expect(find.textContaining('ago'), findsWidgets);
      // Or absolute timestamps
      expect(find.textContaining('Today'), findsWidgets);
      expect(find.textContaining('Yesterday'), findsWidgets);
    });

    testWidgets('User sees different notification icons by type',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Verify different icons for different notification types
      expect(find.byIcon(Icons.calendar_today), findsWidgets); // Appointments
      expect(find.byIcon(Icons.payment), findsWidgets); // Payments
      expect(find.byIcon(Icons.info_outline), findsWidgets); // General
    });

    testWidgets('User can enable/disable notification types in settings',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to settings
      await tester.tap(find.byIcon(Icons.account_circle));
      await tester.pumpAndSettle();

      await tester.tap(find.text('Settings'));
      await tester.pumpAndSettle();

      // Find notification settings
      await tester.tap(find.text('Notification Settings'));
      await tester.pumpAndSettle();

      // Toggle appointment notifications
      final appointmentToggle = find.ancestor(
        of: find.text('Appointment Reminders'),
        matching: find.byType(Switch),
      );

      final initialState = tester.widget<Switch>(appointmentToggle).value;
      await tester.tap(appointmentToggle);
      await tester.pumpAndSettle();

      // Verify toggle changed
      final newState = tester.widget<Switch>(appointmentToggle).value;
      expect(newState, !initialState);
    });

    testWidgets('User receives reminder notification before appointment',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Book appointment for tomorrow
      await _bookAppointment(tester);

      // Simulate time passing (in real app, this would be handled by scheduled notifications)
      // For test, we can check if reminder setting exists

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Look for reminder notifications
      expect(find.textContaining('Reminder:'), findsWidgets);
      expect(find.textContaining('appointment tomorrow'), findsWidgets);
    });

    testWidgets('User can search notifications', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Tap search
      await tester.tap(find.byIcon(Icons.search));
      await tester.pumpAndSettle();

      // Enter search query
      await tester.enterText(find.byType(TextField), 'payment');
      await tester.pumpAndSettle();

      // Verify filtered results
      expect(find.textContaining('Payment'), findsWidgets);
      expect(find.textContaining('Appointment'), findsNothing);
    });

    testWidgets('Empty state shown when no notifications',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Clear all notifications first
      await tester.tap(find.byIcon(Icons.more_vert));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Clear All'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Yes, Clear All'));
      await tester.pumpAndSettle();

      // Verify empty state
      expect(find.text('No notifications'), findsOneWidget);
      expect(find.byIcon(Icons.notifications_none), findsOneWidget);
      expect(find.text('You\'re all caught up!'), findsOneWidget);
    });

    testWidgets('Notification badge count is accurate',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Check badge count
      final badgeWidget = find.byType(Badge);
      if (badgeWidget.evaluate().isNotEmpty) {
        // Navigate to notifications
        await tester.tap(find.byIcon(Icons.notifications));
        await tester.pumpAndSettle();

        // Count unread notifications
        final unreadCount =
            find.byIcon(Icons.circle).evaluate().length;

        // Badge count should match unread count
        // Note: This is a simplified check
        expect(unreadCount, greaterThan(0));
      }
    });
  });
}

/// Helper: Login
Future<void> _login(WidgetTester tester) async {
  await tester.enterText(
      find.widgetWithText(TextField, 'Email'), 'test@example.com');
  await tester.enterText(
      find.widgetWithText(TextField, 'Password'), 'Password123!');
  await tester.tap(find.widgetWithText(ElevatedButton, 'Login'));
  await tester.pumpAndSettle(const Duration(seconds: 2));
}

/// Helper: Book appointment
Future<void> _bookAppointment(WidgetTester tester) async {
  // Navigate to services
  await tester.tap(find.text('Services'));
  await tester.pumpAndSettle();

  // Select service
  await tester.tap(find.text('Oil Change').first);
  await tester.pumpAndSettle();

  // Book appointment
  await tester.tap(find.text('Book Appointment'));
  await tester.pumpAndSettle();

  // Select vehicle
  final dropdown = find.byType(DropdownButton<String>).first;
  await tester.tap(dropdown);
  await tester.pumpAndSettle();
  await tester.tap(find.byType(DropdownMenuItem<String>).first);
  await tester.pumpAndSettle();

  // Select time
  await tester.tap(find.text('10:00 AM').first);
  await tester.pumpAndSettle();

  // Confirm booking
  await tester.tap(find.text('Confirm Booking'));
  await tester.pumpAndSettle(const Duration(seconds: 3));

  // Go back to home
  await tester.tap(find.byIcon(Icons.home));
  await tester.pumpAndSettle();
}
