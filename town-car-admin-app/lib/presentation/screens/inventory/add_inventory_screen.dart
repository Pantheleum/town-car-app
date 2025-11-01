import 'package:flutter/material.dart';
class AddInventoryScreen extends StatelessWidget {
  const AddInventoryScreen({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Add Inventory')),
      body: const Center(child: Text('Add Inventory Form')),
    );
  }
}
