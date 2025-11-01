import 'package:flutter/material.dart';
class PaymentScreen extends StatelessWidget {
  final String bookingId;
  final double amount;
  const PaymentScreen({super.key, required this.bookingId, required this.amount});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Payment')),
      body: Center(child: Text('Payment for \$$amount')),
    );
  }
}
