import 'package:flutter/material.dart';

/// Status badge widget for appointments
class AppointmentStatusBadge extends StatelessWidget {
  final String status;
  final bool isSmall;

  const AppointmentStatusBadge({
    super.key,
    required this.status,
    this.isSmall = false,
  });

  @override
  Widget build(BuildContext context) {
    final config = _getStatusConfig(status.toUpperCase());

    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: isSmall ? 8 : 12,
        vertical: isSmall ? 4 : 6,
      ),
      decoration: BoxDecoration(
        color: config['color'] as Color,
        borderRadius: BorderRadius.circular(isSmall ? 12 : 16),
      ),
      child: Text(
        config['label'] as String,
        style: TextStyle(
          color: Colors.white,
          fontSize: isSmall ? 11 : 12,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }

  Map<String, dynamic> _getStatusConfig(String status) {
    switch (status) {
      case 'PENDING':
        return {
          'label': 'Pending',
          'color': Colors.orange,
        };
      case 'CONFIRMED':
        return {
          'label': 'Confirmed',
          'color': Colors.blue,
        };
      case 'IN_PROGRESS':
        return {
          'label': 'In Progress',
          'color': Colors.purple,
        };
      case 'COMPLETED':
        return {
          'label': 'Completed',
          'color': Colors.green,
        };
      case 'CANCELLED':
        return {
          'label': 'Cancelled',
          'color': Colors.red,
        };
      default:
        return {
          'label': status,
          'color': Colors.grey,
        };
    }
  }
}
