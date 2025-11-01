import 'package:flutter/material.dart';
class BookingConfirmationScreen extends StatelessWidget {
  final String bookingId;
  const BookingConfirmationScreen({super.key, required this.bookingId});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Booking Confirmed')),
      body: Center(child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.check_circle, size: 100, color: Colors.green),
          SizedBox(height: 24),
          Text('Booking Confirmed!', style: Theme.of(context).textTheme.headlineMedium),
          SizedBox(height: 8),
          Text('Booking ID: $bookingId'),
        ],
      )),
    );
  }
}
