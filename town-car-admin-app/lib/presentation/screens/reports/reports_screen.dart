import 'package:flutter/material.dart';
import '../../widgets/admin_drawer.dart';

class ReportsScreen extends StatelessWidget {
  const ReportsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Reports')),
      drawer: const AdminDrawer(),
      body: GridView.count(
        crossAxisCount: 2,
        padding: const EdgeInsets.all(16),
        mainAxisSpacing: 16,
        crossAxisSpacing: 16,
        children: [
          _buildReportCard(context, 'Revenue Report', Icons.attach_money, Colors.green, () => Navigator.pushNamed(context, '/reports/revenue')),
          _buildReportCard(context, 'Services Report', Icons.build, Colors.blue, () => Navigator.pushNamed(context, '/reports/services')),
          _buildReportCard(context, 'Customers Report', Icons.people, Colors.purple, () {}),
          _buildReportCard(context, 'Appointments Report', Icons.calendar_today, Colors.orange, () {}),
        ],
      ),
    );
  }

  Widget _buildReportCard(BuildContext context, String title, IconData icon, Color color, VoidCallback onTap) {
    return Card(
      elevation: 4,
      child: InkWell(
        onTap: onTap,
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 48, color: color),
            const SizedBox(height: 16),
            Text(title, style: Theme.of(context).textTheme.titleMedium, textAlign: TextAlign.center),
          ],
        ),
      ),
    );
  }
}
