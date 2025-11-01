import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:town_car_customer_app/main.dart' as app;

/// Payment Flow E2E Test
/// Tests: Add payment method -> Create payment intent -> Complete payment ->
/// Verify receipt -> View payment history
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('Payment Flow E2E Test', () {
    testWidgets('User can add a credit card', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to payment methods
      await tester.tap(find.byIcon(Icons.account_circle));
      await tester.pumpAndSettle();

      await tester.tap(find.text('Payment Methods'));
      await tester.pumpAndSettle();

      // Add new card
      await tester.tap(find.text('Add Card'));
      await tester.pumpAndSettle();

      // Fill card details
      await tester.enterText(
          find.widgetWithText(TextField, 'Card Number'), '4242424242424242');
      await tester.enterText(find.widgetWithText(TextField, 'MM/YY'), '12/25');
      await tester.enterText(find.widgetWithText(TextField, 'CVV'), '123');
      await tester.enterText(
          find.widgetWithText(TextField, 'Cardholder Name'), 'John Doe');
      await tester.enterText(
          find.widgetWithText(TextField, 'Billing ZIP'), '12345');

      // Save card
      await tester.tap(find.widgetWithText(ElevatedButton, 'Save Card'));
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Verify card added
      expect(find.text('Card Added Successfully'), findsOneWidget);
      expect(find.textContaining('**** 4242'), findsOneWidget);
    });

    testWidgets('User can add multiple payment methods',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to payment methods
      await _navigateToPaymentMethods(tester);

      // Add first card (Visa)
      await _addCard(tester, '4242424242424242', '12/25', '123', 'Visa Card');

      // Add second card (Mastercard)
      await tester.tap(find.text('Add Card'));
      await tester.pumpAndSettle();

      await _addCard(
          tester, '5555555555554444', '06/26', '456', 'Mastercard');

      // Verify both cards are listed
      expect(find.textContaining('**** 4242'), findsOneWidget);
      expect(find.textContaining('**** 4444'), findsOneWidget);
    });

    testWidgets('User can set default payment method',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      await _navigateToPaymentMethods(tester);

      // Tap on card options
      await tester.tap(find.byIcon(Icons.more_vert).first);
      await tester.pumpAndSettle();

      // Set as default
      await tester.tap(find.text('Set as Default'));
      await tester.pumpAndSettle();

      // Verify default badge appears
      expect(find.text('Default'), findsOneWidget);
    });

    testWidgets('User can delete payment method',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      await _navigateToPaymentMethods(tester);

      // Count initial cards
      final initialCards = find.byType(Card).evaluate().length;

      // Tap on card options
      await tester.tap(find.byIcon(Icons.more_vert).first);
      await tester.pumpAndSettle();

      // Delete card
      await tester.tap(find.text('Delete'));
      await tester.pumpAndSettle();

      // Confirm deletion
      await tester.tap(find.text('Yes, Delete'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify card removed
      final currentCards = find.byType(Card).evaluate().length;
      expect(currentCards, lessThan(initialCards));
    });

    testWidgets('User can make payment for appointment',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Create an appointment first
      await _createAppointment(tester);

      // Navigate to payment
      await tester.tap(find.text('Pay Now'));
      await tester.pumpAndSettle();

      // Verify payment details
      expect(find.text('Payment Details'), findsOneWidget);
      expect(find.textContaining('Amount:'), findsOneWidget);
      expect(find.textContaining('\$'), findsOneWidget);

      // Select payment method
      await tester.tap(find.byType(RadioListTile<String>).first);
      await tester.pumpAndSettle();

      // Confirm payment
      await tester.tap(find.widgetWithText(ElevatedButton, 'Confirm Payment'));
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Verify payment success
      expect(find.text('Payment Successful'), findsOneWidget);
      expect(find.byIcon(Icons.check_circle_outline), findsOneWidget);
    });

    testWidgets('User can view receipt after payment',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Make a payment
      await _makePayment(tester);

      // Tap View Receipt
      await tester.tap(find.text('View Receipt'));
      await tester.pumpAndSettle();

      // Verify receipt details
      expect(find.text('Receipt'), findsOneWidget);
      expect(find.text('Transaction ID:'), findsOneWidget);
      expect(find.text('Date:'), findsOneWidget);
      expect(find.text('Service:'), findsOneWidget);
      expect(find.text('Amount Paid:'), findsOneWidget);
      expect(find.text('Payment Method:'), findsOneWidget);

      // Verify action buttons
      expect(find.text('Download PDF'), findsOneWidget);
      expect(find.text('Email Receipt'), findsOneWidget);
    });

    testWidgets('User can download receipt as PDF',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      await _makePayment(tester);

      // View receipt
      await tester.tap(find.text('View Receipt'));
      await tester.pumpAndSettle();

      // Download PDF
      await tester.tap(find.text('Download PDF'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify download success message
      expect(find.textContaining('Receipt downloaded'), findsOneWidget);
    });

    testWidgets('User can email receipt', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      await _makePayment(tester);

      // View receipt
      await tester.tap(find.text('View Receipt'));
      await tester.pumpAndSettle();

      // Email receipt
      await tester.tap(find.text('Email Receipt'));
      await tester.pumpAndSettle();

      // Enter email (or use default)
      final emailDialog = find.widgetWithText(TextField, 'Email Address');
      if (emailDialog.evaluate().isNotEmpty) {
        await tester.enterText(emailDialog, 'test@example.com');
      }

      await tester.tap(find.text('Send'));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Verify email sent
      expect(find.textContaining('Receipt sent to'), findsOneWidget);
    });

    testWidgets('User can view payment history', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to payment history
      await tester.tap(find.byIcon(Icons.account_circle));
      await tester.pumpAndSettle();

      await tester.tap(find.text('Payment History'));
      await tester.pumpAndSettle();

      // Verify history is displayed
      expect(find.text('Payment History'), findsOneWidget);
      expect(find.byType(ListTile), findsWidgets);

      // Verify payment details in list
      expect(find.textContaining('\$'), findsWidgets);
      expect(find.textContaining('**** '), findsWidgets);
    });

    testWidgets('User can filter payment history by date',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Navigate to payment history
      await _navigateToPaymentHistory(tester);

      // Tap filter button
      await tester.tap(find.byIcon(Icons.filter_list));
      await tester.pumpAndSettle();

      // Select date range
      await tester.tap(find.text('Last 30 Days'));
      await tester.pumpAndSettle();

      // Verify filtered results
      expect(find.text('Showing payments from last 30 days'), findsOneWidget);
    });

    testWidgets('User can search payment history', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      await _navigateToPaymentHistory(tester);

      // Tap search button
      await tester.tap(find.byIcon(Icons.search));
      await tester.pumpAndSettle();

      // Enter search query
      await tester.enterText(find.byType(TextField), 'Oil Change');
      await tester.pumpAndSettle();

      // Verify search results
      expect(find.textContaining('Oil Change'), findsWidgets);
    });

    testWidgets('Payment fails with invalid card',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Add invalid card (test card that always fails)
      await _navigateToPaymentMethods(tester);

      await tester.tap(find.text('Add Card'));
      await tester.pumpAndSettle();

      await tester.enterText(
          find.widgetWithText(TextField, 'Card Number'), '4000000000000002');
      await tester.enterText(find.widgetWithText(TextField, 'MM/YY'), '12/25');
      await tester.enterText(find.widgetWithText(TextField, 'CVV'), '123');
      await tester.enterText(
          find.widgetWithText(TextField, 'Cardholder Name'), 'Decline Test');

      await tester.tap(find.widgetWithText(ElevatedButton, 'Save Card'));
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Verify error message
      expect(find.textContaining('card was declined'), findsOneWidget);
    });

    testWidgets('User can retry failed payment', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      // Attempt payment that will fail
      await _createAppointment(tester);
      await tester.tap(find.text('Pay Now'));
      await tester.pumpAndSettle();

      // Select invalid payment method
      // (assuming we have a saved invalid card from previous test)
      await tester.tap(find.byType(RadioListTile<String>).last);
      await tester.pumpAndSettle();

      await tester.tap(find.widgetWithText(ElevatedButton, 'Confirm Payment'));
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Verify retry option appears
      expect(find.text('Payment Failed'), findsOneWidget);
      expect(find.text('Retry'), findsOneWidget);

      // Tap retry
      await tester.tap(find.text('Retry'));
      await tester.pumpAndSettle();

      // Select different payment method and retry
      await tester.tap(find.byType(RadioListTile<String>).first);
      await tester.pumpAndSettle();

      await tester.tap(find.widgetWithText(ElevatedButton, 'Confirm Payment'));
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Verify success
      expect(find.text('Payment Successful'), findsOneWidget);
    });

    testWidgets('User can see payment processing indicator',
        (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      await _login(tester);

      await _createAppointment(tester);
      await tester.tap(find.text('Pay Now'));
      await tester.pumpAndSettle();

      await tester.tap(find.byType(RadioListTile<String>).first);
      await tester.pumpAndSettle();

      // Tap confirm payment
      await tester.tap(find.widgetWithText(ElevatedButton, 'Confirm Payment'));

      // Immediately check for processing indicator
      await tester.pump();
      expect(find.byType(CircularProgressIndicator), findsOneWidget);
      expect(find.text('Processing payment...'), findsOneWidget);

      // Wait for completion
      await tester.pumpAndSettle(const Duration(seconds: 3));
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

/// Helper: Navigate to payment methods
Future<void> _navigateToPaymentMethods(WidgetTester tester) async {
  await tester.tap(find.byIcon(Icons.account_circle));
  await tester.pumpAndSettle();
  await tester.tap(find.text('Payment Methods'));
  await tester.pumpAndSettle();
}

/// Helper: Navigate to payment history
Future<void> _navigateToPaymentHistory(WidgetTester tester) async {
  await tester.tap(find.byIcon(Icons.account_circle));
  await tester.pumpAndSettle();
  await tester.tap(find.text('Payment History'));
  await tester.pumpAndSettle();
}

/// Helper: Add a card
Future<void> _addCard(WidgetTester tester, String cardNumber, String expiry,
    String cvv, String name) async {
  await tester.enterText(find.widgetWithText(TextField, 'Card Number'), cardNumber);
  await tester.enterText(find.widgetWithText(TextField, 'MM/YY'), expiry);
  await tester.enterText(find.widgetWithText(TextField, 'CVV'), cvv);
  await tester.enterText(find.widgetWithText(TextField, 'Cardholder Name'), name);
  await tester.tap(find.widgetWithText(ElevatedButton, 'Save Card'));
  await tester.pumpAndSettle(const Duration(seconds: 3));
}

/// Helper: Create appointment
Future<void> _createAppointment(WidgetTester tester) async {
  await tester.tap(find.text('Services'));
  await tester.pumpAndSettle();

  await tester.tap(find.text('Oil Change').first);
  await tester.pumpAndSettle();

  await tester.tap(find.text('Book Appointment'));
  await tester.pumpAndSettle();

  // Select vehicle, date, time
  final dropdown = find.byType(DropdownButton<String>).first;
  await tester.tap(dropdown);
  await tester.pumpAndSettle();
  await tester.tap(find.byType(DropdownMenuItem<String>).first);
  await tester.pumpAndSettle();

  await tester.tap(find.text('10:00 AM').first);
  await tester.pumpAndSettle();

  await tester.tap(find.text('Confirm Booking'));
  await tester.pumpAndSettle(const Duration(seconds: 3));
}

/// Helper: Make payment
Future<void> _makePayment(WidgetTester tester) async {
  await _createAppointment(tester);

  await tester.tap(find.text('Pay Now'));
  await tester.pumpAndSettle();

  await tester.tap(find.byType(RadioListTile<String>).first);
  await tester.pumpAndSettle();

  await tester.tap(find.widgetWithText(ElevatedButton, 'Confirm Payment'));
  await tester.pumpAndSettle(const Duration(seconds: 3));
}
