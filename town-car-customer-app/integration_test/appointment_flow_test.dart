import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:town_car_customer_app/main.dart' as app;

/// Appointment Flow E2E Test
/// Tests: Check availability -> Select service -> Choose time slot ->
/// Confirm -> Receive notification -> View details -> Cancel
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('Appointment Flow E2E Test', () {
    setUp(() async {
      // Login before each test
      app.main();
    });

    testWidgets('User can check service availability',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      // Login
      await _login(tester);

      // Navigate to services
      await tester.tap(find.text('Services'));
      await tester.pumpAndSettle();

      // Select a service
      await tester.tap(find.text('Oil Change').first);
      await tester.pumpAndSettle();

      // Tap Check Availability
      await tester.tap(find.text('Check Availability'));
      await tester.pumpAndSettle();

      // Verify availability calendar is shown
      expect(find.byType(CalendarDatePicker), findsOneWidget);

      // Select a date
      final nextWeek = DateTime.now().add(const Duration(days: 7));
      await tester.tap(find.text(nextWeek.day.toString()));
      await tester.pumpAndSettle();

      // Verify time slots are shown
      expect(find.text('Available Time Slots'), findsOneWidget);
      expect(find.text('9:00 AM'), findsWidgets);
      expect(find.text('10:00 AM'), findsWidgets);
    });

    testWidgets('User can select service and time slot',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate and select service
      await tester.tap(find.text('Services'));
      await tester.pumpAndSettle();

      await tester.tap(find.text('Brake Service').first);
      await tester.pumpAndSettle();

      // Book appointment
      await tester.tap(find.text('Book Appointment'));
      await tester.pumpAndSettle();

      // Select vehicle
      await _selectVehicle(tester);

      // Select date (tomorrow)
      await _selectDate(tester, 1);

      // Select time slot
      await tester.tap(find.text('2:00 PM').first);
      await tester.pumpAndSettle();

      // Verify selection
      expect(find.text('Selected: 2:00 PM'), findsOneWidget);
    });

    testWidgets('User can confirm appointment booking',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Complete booking flow
      await _completeBookingFlow(tester);

      // Confirm booking
      await tester.tap(find.text('Confirm Booking'));
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Verify confirmation screen
      expect(find.text('Booking Confirmed'), findsOneWidget);
      expect(find.text('Your appointment has been scheduled'), findsOneWidget);
      expect(find.byIcon(Icons.check_circle), findsOneWidget);

      // Verify appointment ID is shown
      expect(find.textContaining('Appointment #'), findsOneWidget);
    });

    testWidgets('User receives notification after booking',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Complete booking
      await _completeBookingFlow(tester);
      await tester.tap(find.text('Confirm Booking'));
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to notifications
      await tester.tap(find.byIcon(Icons.notifications));
      await tester.pumpAndSettle();

      // Verify notification exists
      expect(find.text('Appointment Confirmed'), findsOneWidget);
      expect(find.textContaining('Your appointment for'), findsOneWidget);
    });

    testWidgets('User can view appointment details',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to appointments
      await tester.tap(find.text('Appointments'));
      await tester.pumpAndSettle();

      // Tap on first appointment
      final appointmentCard = find.byType(Card).first;
      await tester.tap(appointmentCard);
      await tester.pumpAndSettle();

      // Verify details are shown
      expect(find.text('Appointment Details'), findsOneWidget);
      expect(find.text('Service:'), findsOneWidget);
      expect(find.text('Date:'), findsOneWidget);
      expect(find.text('Time:'), findsOneWidget);
      expect(find.text('Vehicle:'), findsOneWidget);
      expect(find.text('Status:'), findsOneWidget);

      // Verify action buttons
      expect(find.text('Cancel Appointment'), findsOneWidget);
      expect(find.text('Reschedule'), findsOneWidget);
    });

    testWidgets('User can cancel appointment', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to appointments
      await tester.tap(find.text('Appointments'));
      await tester.pumpAndSettle();

      // Open appointment details
      await tester.tap(find.byType(Card).first);
      await tester.pumpAndSettle();

      // Tap cancel button
      await tester.tap(find.text('Cancel Appointment'));
      await tester.pumpAndSettle();

      // Confirm cancellation dialog
      expect(find.text('Cancel Appointment?'), findsOneWidget);
      expect(
          find.text('Are you sure you want to cancel this appointment?'),
          findsOneWidget);

      await tester.tap(find.text('Yes, Cancel'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify cancellation success
      expect(find.text('Appointment Cancelled'), findsOneWidget);

      // Verify status updated
      expect(find.text('Status: Cancelled'), findsOneWidget);
    });

    testWidgets('User can reschedule appointment',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to appointments
      await tester.tap(find.text('Appointments'));
      await tester.pumpAndSettle();

      // Open appointment details
      await tester.tap(find.byType(Card).first);
      await tester.pumpAndSettle();

      // Tap reschedule button
      await tester.tap(find.text('Reschedule'));
      await tester.pumpAndSettle();

      // Select new date (3 days from now)
      await _selectDate(tester, 3);

      // Select new time
      await tester.tap(find.text('3:00 PM').first);
      await tester.pumpAndSettle();

      // Confirm reschedule
      await tester.tap(find.text('Confirm Reschedule'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify success
      expect(find.text('Appointment Rescheduled'), findsOneWidget);
    });

    testWidgets('User cannot book overlapping appointments',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Book first appointment
      await _completeBookingFlow(tester);
      await tester.tap(find.text('Confirm Booking'));
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Go back to home
      await tester.tap(find.byIcon(Icons.home));
      await tester.pumpAndSettle();

      // Try to book second appointment at same time
      await _completeBookingFlow(tester);
      await tester.tap(find.text('Confirm Booking'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify error message
      expect(find.textContaining('already have an appointment'), findsOneWidget);
    });

    testWidgets('User can filter appointments by status',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to appointments
      await tester.tap(find.text('Appointments'));
      await tester.pumpAndSettle();

      // Tap filter button
      await tester.tap(find.byIcon(Icons.filter_list));
      await tester.pumpAndSettle();

      // Select 'Upcoming' filter
      await tester.tap(find.text('Upcoming'));
      await tester.pumpAndSettle();

      // Verify only upcoming appointments shown
      expect(find.text('Status: Pending'), findsWidgets);
      expect(find.text('Status: Confirmed'), findsWidgets);
      expect(find.text('Status: Cancelled'), findsNothing);

      // Change to 'Completed' filter
      await tester.tap(find.byIcon(Icons.filter_list));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Completed'));
      await tester.pumpAndSettle();

      // Verify only completed appointments shown
      expect(find.text('Status: Completed'), findsWidgets);
    });

    testWidgets('User can add notes to appointment',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Start booking flow
      await _completeBookingFlow(tester, includeNotes: false);

      // Add notes
      final notesField = find.widgetWithText(TextField, 'Additional Notes');
      await tester.enterText(
          notesField, 'Strange noise when braking. Please check carefully.');

      // Confirm booking
      await tester.tap(find.text('Confirm Booking'));
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // View appointment details
      await tester.tap(find.text('View Details'));
      await tester.pumpAndSettle();

      // Verify notes are saved
      expect(find.text('Strange noise when braking. Please check carefully.'),
          findsOneWidget);
    });
  });
}

/// Helper: Login user
Future<void> _login(WidgetTester tester) async {
  await tester.enterText(
      find.widgetWithText(TextField, 'Email'), 'test@example.com');
  await tester.enterText(
      find.widgetWithText(TextField, 'Password'), 'Password123!');
  await tester.tap(find.widgetWithText(ElevatedButton, 'Login'));
  await tester.pumpAndSettle(const Duration(seconds: 2));
}

/// Helper: Select vehicle
Future<void> _selectVehicle(WidgetTester tester) async {
  final dropdown = find.byType(DropdownButton<String>).first;
  await tester.tap(dropdown);
  await tester.pumpAndSettle();

  // Select first vehicle
  final firstVehicle = find.byType(DropdownMenuItem<String>).first;
  await tester.tap(firstVehicle);
  await tester.pumpAndSettle();
}

/// Helper: Select date
Future<void> _selectDate(WidgetTester tester, int daysFromNow) async {
  final dateField = find.widgetWithText(TextField, 'Select Date');
  await tester.tap(dateField);
  await tester.pumpAndSettle();

  final targetDate = DateTime.now().add(Duration(days: daysFromNow));
  final dateButton = find.text(targetDate.day.toString());

  if (dateButton.evaluate().isNotEmpty) {
    await tester.tap(dateButton);
    await tester.pumpAndSettle();
    await tester.tap(find.text('OK'));
    await tester.pumpAndSettle();
  }
}

/// Helper: Complete full booking flow
Future<void> _completeBookingFlow(WidgetTester tester,
    {bool includeNotes = true}) async {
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
  await _selectVehicle(tester);

  // Select date
  await _selectDate(tester, 1);

  // Select time
  await tester.tap(find.text('10:00 AM').first);
  await tester.pumpAndSettle();

  // Add notes if required
  if (includeNotes) {
    await tester.enterText(
        find.widgetWithText(TextField, 'Additional Notes'),
        'Regular maintenance');
  }
}
