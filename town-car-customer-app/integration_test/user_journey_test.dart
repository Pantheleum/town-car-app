import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:town_car_customer_app/main.dart' as app;

/// Complete User Journey E2E Test
/// Tests: Registration -> Login -> Add Vehicle -> Browse Services ->
/// Book Appointment -> Make Payment -> View History
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('Complete User Journey E2E Test', () {
    testWidgets('User can complete full journey from registration to payment',
        (WidgetTester tester) async {
      // Start the app
      app.main();
      await tester.pumpAndSettle();

      // Step 1: User Registration
      await _testUserRegistration(tester);

      // Step 2: Login
      await _testLogin(tester);

      // Step 3: Add Vehicle
      await _testAddVehicle(tester);

      // Step 4: Browse Services
      await _testBrowseServices(tester);

      // Step 5: Book Appointment
      await _testBookAppointment(tester);

      // Step 6: Make Payment
      await _testMakePayment(tester);

      // Step 7: View History
      await _testViewHistory(tester);
    });

    testWidgets('User can navigate back through the journey',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      // Login
      await _performLogin(tester, 'test@example.com', 'Password123!');

      // Navigate to services
      await tester.tap(find.text('Services'));
      await tester.pumpAndSettle();

      // Navigate back
      await tester.tap(find.byType(BackButton));
      await tester.pumpAndSettle();

      // Verify we're back at home
      expect(find.text('Home'), findsOneWidget);
    });

    testWidgets('User session persists across app restarts',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      // Login
      await _performLogin(tester, 'test@example.com', 'Password123!');

      // Restart app (simulate)
      await tester.pumpWidget(Container());
      app.main();
      await tester.pumpAndSettle();

      // Should still be logged in
      expect(find.text('Home'), findsOneWidget);
    });
  });
}

/// Test user registration flow
Future<void> _testUserRegistration(WidgetTester tester) async {
  // Find and tap Register button
  final registerButton = find.text('Create Account');
  expect(registerButton, findsOneWidget);
  await tester.tap(registerButton);
  await tester.pumpAndSettle();

  // Fill registration form
  await tester.enterText(
      find.widgetWithText(TextField, 'Full Name'), 'John Doe');
  await tester.enterText(
      find.widgetWithText(TextField, 'Email'), 'john.doe@example.com');
  await tester.enterText(
      find.widgetWithText(TextField, 'Phone'), '+1234567890');
  await tester.enterText(
      find.widgetWithText(TextField, 'Password'), 'SecurePassword123!');
  await tester.enterText(
      find.widgetWithText(TextField, 'Confirm Password'), 'SecurePassword123!');

  // Tap register submit button
  final submitButton = find.widgetWithText(ElevatedButton, 'Register');
  expect(submitButton, findsOneWidget);
  await tester.tap(submitButton);
  await tester.pumpAndSettle(const Duration(seconds: 3));

  // Verify success
  expect(find.text('Registration successful'), findsOneWidget);
}

/// Test login flow
Future<void> _testLogin(WidgetTester tester) async {
  // Navigate to login
  final loginButton = find.text('Login');
  expect(loginButton, findsOneWidget);
  await tester.tap(loginButton);
  await tester.pumpAndSettle();

  await _performLogin(tester, 'john.doe@example.com', 'SecurePassword123!');

  // Verify we're on home screen
  expect(find.text('Home'), findsOneWidget);
  expect(find.text('Welcome back'), findsOneWidget);
}

/// Helper: Perform login
Future<void> _performLogin(
    WidgetTester tester, String email, String password) async {
  await tester.enterText(find.widgetWithText(TextField, 'Email'), email);
  await tester.enterText(find.widgetWithText(TextField, 'Password'), password);

  final submitButton = find.widgetWithText(ElevatedButton, 'Login');
  await tester.tap(submitButton);
  await tester.pumpAndSettle(const Duration(seconds: 2));
}

/// Test add vehicle flow
Future<void> _testAddVehicle(WidgetTester tester) async {
  // Navigate to vehicles
  final vehiclesTab = find.text('Vehicles');
  await tester.tap(vehiclesTab);
  await tester.pumpAndSettle();

  // Tap add vehicle button
  final addButton = find.byIcon(Icons.add);
  await tester.tap(addButton);
  await tester.pumpAndSettle();

  // Fill vehicle form
  await tester.enterText(find.widgetWithText(TextField, 'Make'), 'Toyota');
  await tester.enterText(find.widgetWithText(TextField, 'Model'), 'Camry');
  await tester.enterText(find.widgetWithText(TextField, 'Year'), '2020');
  await tester.enterText(
      find.widgetWithText(TextField, 'VIN'), '1HGBH41JXMN109186');
  await tester.enterText(
      find.widgetWithText(TextField, 'License Plate'), 'ABC1234');
  await tester.enterText(find.widgetWithText(TextField, 'Color'), 'Silver');

  // Submit
  final saveButton = find.widgetWithText(ElevatedButton, 'Save Vehicle');
  await tester.tap(saveButton);
  await tester.pumpAndSettle(const Duration(seconds: 2));

  // Verify vehicle added
  expect(find.text('Toyota Camry'), findsOneWidget);
  expect(find.text('2020'), findsOneWidget);
}

/// Test browse services flow
Future<void> _testBrowseServices(WidgetTester tester) async {
  // Navigate to services
  final servicesTab = find.text('Services');
  await tester.tap(servicesTab);
  await tester.pumpAndSettle();

  // Verify services are displayed
  expect(find.text('Oil Change'), findsWidgets);
  expect(find.text('Brake Service'), findsWidgets);

  // Tap on a service
  final oilChangeService = find.text('Oil Change').first;
  await tester.tap(oilChangeService);
  await tester.pumpAndSettle();

  // Verify service details
  expect(find.text('Service Details'), findsOneWidget);
  expect(find.byType(ElevatedButton), findsWidgets);
}

/// Test book appointment flow
Future<void> _testBookAppointment(WidgetTester tester) async {
  // Tap Book Appointment button
  final bookButton = find.widgetWithText(ElevatedButton, 'Book Appointment');
  await tester.tap(bookButton);
  await tester.pumpAndSettle();

  // Select vehicle
  final vehicleDropdown = find.byType(DropdownButton<String>).first;
  await tester.tap(vehicleDropdown);
  await tester.pumpAndSettle();

  final vehicleOption = find.text('Toyota Camry').last;
  await tester.tap(vehicleOption);
  await tester.pumpAndSettle();

  // Select date
  final dateField = find.widgetWithText(TextField, 'Select Date');
  await tester.tap(dateField);
  await tester.pumpAndSettle();

  // Select tomorrow's date
  final tomorrowDate = DateTime.now().add(const Duration(days: 1)).day;
  final dateButton = find.text(tomorrowDate.toString());
  if (dateButton.evaluate().isNotEmpty) {
    await tester.tap(dateButton);
    await tester.pumpAndSettle();

    // Tap OK on date picker
    await tester.tap(find.text('OK'));
    await tester.pumpAndSettle();
  }

  // Select time slot
  final timeSlot = find.text('10:00 AM').first;
  await tester.tap(timeSlot);
  await tester.pumpAndSettle();

  // Add notes
  await tester.enterText(
      find.widgetWithText(TextField, 'Notes'), 'Please check brakes too');

  // Confirm booking
  final confirmButton = find.widgetWithText(ElevatedButton, 'Confirm Booking');
  await tester.tap(confirmButton);
  await tester.pumpAndSettle(const Duration(seconds: 3));

  // Verify booking success
  expect(find.text('Booking Confirmed'), findsOneWidget);
}

/// Test payment flow
Future<void> _testMakePayment(WidgetTester tester) async {
  // Navigate to payment
  final payButton = find.widgetWithText(ElevatedButton, 'Pay Now');
  if (payButton.evaluate().isNotEmpty) {
    await tester.tap(payButton);
    await tester.pumpAndSettle();

    // Add payment method
    await tester.tap(find.text('Add Card'));
    await tester.pumpAndSettle();

    // Fill card details
    await tester.enterText(
        find.widgetWithText(TextField, 'Card Number'), '4242424242424242');
    await tester.enterText(find.widgetWithText(TextField, 'MM/YY'), '12/25');
    await tester.enterText(find.widgetWithText(TextField, 'CVV'), '123');
    await tester.enterText(
        find.widgetWithText(TextField, 'Cardholder Name'), 'John Doe');

    // Save card
    final saveCardButton = find.widgetWithText(ElevatedButton, 'Save Card');
    await tester.tap(saveCardButton);
    await tester.pumpAndSettle();

    // Confirm payment
    final confirmPaymentButton =
        find.widgetWithText(ElevatedButton, 'Confirm Payment');
    await tester.tap(confirmPaymentButton);
    await tester.pumpAndSettle(const Duration(seconds: 3));

    // Verify payment success
    expect(find.text('Payment Successful'), findsOneWidget);
  }
}

/// Test view history flow
Future<void> _testViewHistory(WidgetTester tester) async {
  // Navigate to appointments/history
  final appointmentsTab = find.text('Appointments');
  await tester.tap(appointmentsTab);
  await tester.pumpAndSettle();

  // Verify appointment appears in history
  expect(find.text('Oil Change'), findsOneWidget);
  expect(find.text('Toyota Camry'), findsOneWidget);

  // Tap on appointment to view details
  final appointmentCard = find.byType(Card).first;
  await tester.tap(appointmentCard);
  await tester.pumpAndSettle();

  // Verify appointment details
  expect(find.text('Appointment Details'), findsOneWidget);
  expect(find.text('Status:'), findsOneWidget);
}
