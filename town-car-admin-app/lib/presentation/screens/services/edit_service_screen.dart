import 'package:flutter/material.dart';
class EditServiceScreen extends StatelessWidget {
  final String serviceId;
  const EditServiceScreen({super.key, required this.serviceId});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Edit Service')),
      body: Center(child: Text('Edit Service: $serviceId')),
    );
  }
}
