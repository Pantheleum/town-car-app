import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:town_car_customer_app/main.dart' as app;

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('Customer App E2E Tests', () {
    testWidgets('Complete Booking Flow', (WidgetTester tester) async {
      // Start the app
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Skip onboarding if present
      if (find.text('Get Started').evaluate().isNotEmpty) {
        await tester.tap(find.text('Get Started'));
        await tester.pumpAndSettle();
      }

      // Navigate to login if on welcome screen
      if (find.text('Sign In').evaluate().isNotEmpty) {
        await tester.tap(find.text('Sign In'));
        await tester.pumpAndSettle();
      }

      // Login
      final emailField = find.byType(TextField).first;
      final passwordField = find.byType(TextField).last;

      await tester.enterText(emailField, 'test@example.com');
      await tester.enterText(passwordField, 'Test@123456');
      await tester.pumpAndSettle();

      // Tap login button
      final loginButton = find.widgetWithText(ElevatedButton, 'Login');
      if (loginButton.evaluate().isNotEmpty) {
        await tester.tap(loginButton);
        await tester.pumpAndSettle(const Duration(seconds: 3));
      }

      // Verify we're on home screen
      expect(
        find.byType(BottomNavigationBar),
        findsOneWidget,
        reason: 'Should be on home screen with bottom navigation',
      );

      // Navigate to booking screen
      final bookingTab = find.byIcon(Icons.calendar_today);
      if (bookingTab.evaluate().isNotEmpty) {
        await tester.tap(bookingTab);
        await tester.pumpAndSettle();
      }

      // Select service
      final serviceCard = find.text('Oil Change');
      if (serviceCard.evaluate().isNotEmpty) {
        await tester.tap(serviceCard.first);
        await tester.pumpAndSettle();
      }

      // Select vehicle
      final vehicleDropdown = find.byType(DropdownButton<String>).first;
      if (vehicleDropdown.evaluate().isNotEmpty) {
        await tester.tap(vehicleDropdown);
        await tester.pumpAndSettle();

        // Select first vehicle from dropdown
        final firstVehicle = find.text('Toyota Camry').last;
        if (firstVehicle.evaluate().isNotEmpty) {
          await tester.tap(firstVehicle);
          await tester.pumpAndSettle();
        }
      }

      // Select date
      final datePickerButton = find.byIcon(Icons.calendar_month);
      if (datePickerButton.evaluate().isNotEmpty) {
        await tester.tap(datePickerButton);
        await tester.pumpAndSettle();

        // Select tomorrow (day 15 or next available)
        final availableDay = find.text('15');
        if (availableDay.evaluate().isNotEmpty) {
          await tester.tap(availableDay.first);
          await tester.pumpAndSettle();
        }

        // Confirm date selection
        final okButton = find.text('OK');
        if (okButton.evaluate().isNotEmpty) {
          await tester.tap(okButton);
          await tester.pumpAndSettle();
        }
      }

      // Select time slot
      final timeSlotCard = find.text('10:00 AM');
      if (timeSlotCard.evaluate().isNotEmpty) {
        await tester.tap(timeSlotCard.first);
        await tester.pumpAndSettle();
      }

      // Confirm booking
      final confirmButton = find.widgetWithText(ElevatedButton, 'Confirm Booking');
      if (confirmButton.evaluate().isNotEmpty) {
        await tester.tap(confirmButton);
        await tester.pumpAndSettle(const Duration(seconds: 3));
      }

      // Verify success message
      expect(
        find.textContaining('Appointment'),
        findsWidgets,
        reason: 'Should show appointment confirmation',
      );
    }, timeout: const Timeout(Duration(minutes: 2)));

    testWidgets('View and Navigate Appointments', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Assume already logged in, navigate to appointments
      final appointmentsTab = find.byIcon(Icons.event_note);
      if (appointmentsTab.evaluate().isNotEmpty) {
        await tester.tap(appointmentsTab);
        await tester.pumpAndSettle();
      }

      // Verify appointments screen loaded
      expect(
        find.text('My Appointments'),
        findsOneWidget,
        reason: 'Should be on appointments screen',
      );

      // Tap on first appointment if available
      final appointmentCard = find.byType(Card).first;
      if (appointmentCard.evaluate().isNotEmpty) {
        await tester.tap(appointmentCard);
        await tester.pumpAndSettle();

        // Verify appointment details screen
        expect(
          find.text('Appointment Details'),
          findsOneWidget,
          reason: 'Should show appointment details',
        );

        // Go back
        final backButton = find.byType(BackButton);
        if (backButton.evaluate().isNotEmpty) {
          await tester.tap(backButton);
          await tester.pumpAndSettle();
        }
      }
    });

    testWidgets('Update Vehicle Information', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to profile/vehicles
      final profileTab = find.byIcon(Icons.person);
      if (profileTab.evaluate().isNotEmpty) {
        await tester.tap(profileTab);
        await tester.pumpAndSettle();
      }

      // Find and tap on "My Vehicles"
      final myVehiclesButton = find.text('My Vehicles');
      if (myVehiclesButton.evaluate().isNotEmpty) {
        await tester.tap(myVehiclesButton);
        await tester.pumpAndSettle();
      }

      // Tap on first vehicle
      final vehicleCard = find.byType(Card).first;
      if (vehicleCard.evaluate().isNotEmpty) {
        await tester.tap(vehicleCard);
        await tester.pumpAndSettle();
      }

      // Find edit button
      final editButton = find.byIcon(Icons.edit);
      if (editButton.evaluate().isNotEmpty) {
        await tester.tap(editButton);
        await tester.pumpAndSettle();
      }

      // Update mileage
      final mileageField = find.widgetWithText(TextField, 'Mileage');
      if (mileageField.evaluate().isNotEmpty) {
        await tester.enterText(mileageField, '16000');
        await tester.pumpAndSettle();
      }

      // Save changes
      final saveButton = find.widgetWithText(ElevatedButton, 'Save');
      if (saveButton.evaluate().isNotEmpty) {
        await tester.tap(saveButton);
        await tester.pumpAndSettle(const Duration(seconds: 2));
      }

      // Verify success
      expect(
        find.textContaining('updated'),
        findsWidgets,
        reason: 'Should show update confirmation',
      );
    });

    testWidgets('Cancel Appointment Flow', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to appointments
      final appointmentsTab = find.byIcon(Icons.event_note);
      if (appointmentsTab.evaluate().isNotEmpty) {
        await tester.tap(appointmentsTab);
        await tester.pumpAndSettle();
      }

      // Find pending appointment
      final pendingAppointment = find.textContaining('Pending');
      if (pendingAppointment.evaluate().isNotEmpty) {
        // Tap on appointment card
        await tester.tap(find.byType(Card).first);
        await tester.pumpAndSettle();

        // Find cancel button
        final cancelButton = find.widgetWithText(TextButton, 'Cancel Appointment');
        if (cancelButton.evaluate().isNotEmpty) {
          await tester.tap(cancelButton);
          await tester.pumpAndSettle();

          // Confirm cancellation in dialog
          final confirmButton = find.text('Confirm');
          if (confirmButton.evaluate().isNotEmpty) {
            await tester.tap(confirmButton);
            await tester.pumpAndSettle(const Duration(seconds: 2));
          }

          // Verify cancellation
          expect(
            find.textContaining('Cancelled'),
            findsWidgets,
            reason: 'Should show cancellation confirmation',
          );
        }
      }
    });

    testWidgets('Search Services', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to services
      final servicesTab = find.byIcon(Icons.build);
      if (servicesTab.evaluate().isNotEmpty) {
        await tester.tap(servicesTab);
        await tester.pumpAndSettle();
      }

      // Find search field
      final searchField = find.byType(TextField).first;
      if (searchField.evaluate().isNotEmpty) {
        await tester.enterText(searchField, 'oil');
        await tester.pumpAndSettle();

        // Verify filtered results
        expect(
          find.textContaining('Oil'),
          findsWidgets,
          reason: 'Should show oil-related services',
        );
      }
    });

    testWidgets('View Service Details', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to home/services
      final homeTab = find.byIcon(Icons.home);
      if (homeTab.evaluate().isNotEmpty) {
        await tester.tap(homeTab);
        await tester.pumpAndSettle();
      }

      // Tap on first service card
      final serviceCard = find.byType(Card).first;
      if (serviceCard.evaluate().isNotEmpty) {
        await tester.tap(serviceCard);
        await tester.pumpAndSettle();

        // Verify service details shown
        expect(
          find.text('Service Details'),
          findsOneWidget,
          reason: 'Should show service details screen',
        );

        // Verify price is displayed
        expect(
          find.textContaining('\$'),
          findsWidgets,
          reason: 'Should display service price',
        );
      }
    });

    testWidgets('Add New Vehicle', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to profile
      final profileTab = find.byIcon(Icons.person);
      if (profileTab.evaluate().isNotEmpty) {
        await tester.tap(profileTab);
        await tester.pumpAndSettle();
      }

      // Navigate to My Vehicles
      final myVehiclesButton = find.text('My Vehicles');
      if (myVehiclesButton.evaluate().isNotEmpty) {
        await tester.tap(myVehiclesButton);
        await tester.pumpAndSettle();
      }

      // Tap add vehicle button
      final addButton = find.byIcon(Icons.add);
      if (addButton.evaluate().isNotEmpty) {
        await tester.tap(addButton);
        await tester.pumpAndSettle();
      }

      // Fill vehicle form
      final makeDropdown = find.byType(DropdownButton<String>).first;
      if (makeDropdown.evaluate().isNotEmpty) {
        await tester.tap(makeDropdown);
        await tester.pumpAndSettle();
        await tester.tap(find.text('Toyota').last);
        await tester.pumpAndSettle();
      }

      // Continue with other fields...
      final licensePlateField = find.widgetWithText(TextField, 'License Plate');
      if (licensePlateField.evaluate().isNotEmpty) {
        await tester.enterText(licensePlateField, 'TEST123');
        await tester.pumpAndSettle();
      }

      // Save vehicle
      final saveButton = find.widgetWithText(ElevatedButton, 'Add Vehicle');
      if (saveButton.evaluate().isNotEmpty) {
        await tester.tap(saveButton);
        await tester.pumpAndSettle(const Duration(seconds: 2));
      }
    });

    testWidgets('Update Profile Information', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to profile
      final profileTab = find.byIcon(Icons.person);
      if (profileTab.evaluate().isNotEmpty) {
        await tester.tap(profileTab);
        await tester.pumpAndSettle();
      }

      // Tap edit profile
      final editButton = find.byIcon(Icons.edit);
      if (editButton.evaluate().isNotEmpty) {
        await tester.tap(editButton.first);
        await tester.pumpAndSettle();
      }

      // Update first name
      final firstNameField = find.widgetWithText(TextField, 'First Name');
      if (firstNameField.evaluate().isNotEmpty) {
        await tester.enterText(firstNameField, 'John');
        await tester.pumpAndSettle();
      }

      // Save changes
      final saveButton = find.widgetWithText(ElevatedButton, 'Save');
      if (saveButton.evaluate().isNotEmpty) {
        await tester.tap(saveButton);
        await tester.pumpAndSettle(const Duration(seconds: 2));
      }
    });

    testWidgets('Logout Flow', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Navigate to profile
      final profileTab = find.byIcon(Icons.person);
      if (profileTab.evaluate().isNotEmpty) {
        await tester.tap(profileTab);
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

        // Confirm logout in dialog
        final confirmButton = find.text('Logout');
        if (confirmButton.evaluate().isNotEmpty) {
          await tester.tap(confirmButton.last);
          await tester.pumpAndSettle(const Duration(seconds: 2));
        }

        // Verify back on login screen
        expect(
          find.text('Sign In'),
          findsWidgets,
          reason: 'Should be back on login screen',
        );
      }
    });
  });

  group('Error Handling Tests', () => {
    testWidgets('Invalid Login Credentials', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Enter invalid credentials
      final emailField = find.byType(TextField).first;
      final passwordField = find.byType(TextField).last;

      await tester.enterText(emailField, 'invalid@example.com');
      await tester.enterText(passwordField, 'WrongPassword');
      await tester.pumpAndSettle();

      // Attempt login
      final loginButton = find.widgetWithText(ElevatedButton, 'Login');
      if (loginButton.evaluate().isNotEmpty) {
        await tester.tap(loginButton);
        await tester.pumpAndSettle(const Duration(seconds: 3));
      }

      // Verify error message shown
      expect(
        find.textContaining('Invalid'),
        findsWidgets,
        reason: 'Should show invalid credentials error',
      );
    });

    testWidgets('Network Error Handling', (WidgetTester tester) async {
      // This test would require mocking network failures
      // Implementation depends on your network layer setup
    });
  });
}
