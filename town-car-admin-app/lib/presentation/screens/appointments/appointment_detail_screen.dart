import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../blocs/appointments/appointments_bloc.dart';
import '../../blocs/appointments/appointments_event.dart';
import '../../blocs/appointments/appointments_state.dart';
import '../../widgets/loading_indicator.dart';
import '../../widgets/error_widget.dart';
import '../../widgets/appointment_status_badge.dart';

class AppointmentDetailScreen extends StatefulWidget {
  final String appointmentId;
  const AppointmentDetailScreen({super.key, required this.appointmentId});

  @override
  State<AppointmentDetailScreen> createState() => _AppointmentDetailScreenState();
}

class _AppointmentDetailScreenState extends State<AppointmentDetailScreen> {
  @override
  void initState() {
    super.initState();
    context.read<AppointmentsBloc>().add(AppointmentLoadByIdRequested(widget.appointmentId));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Appointment Details'),
        actions: [
          PopupMenuButton<String>(
            onSelected: (value) {
              switch (value) {
                case 'confirm':
                  context.read<AppointmentsBloc>().add(AppointmentConfirmRequested(widget.appointmentId));
                  break;
                case 'start':
                  context.read<AppointmentsBloc>().add(AppointmentStartServiceRequested(widget.appointmentId));
                  break;
                case 'complete':
                  _showCompleteDialog();
                  break;
                case 'cancel':
                  _showCancelDialog();
                  break;
              }
            },
            itemBuilder: (context) => [
              const PopupMenuItem(value: 'confirm', child: Text('Confirm')),
              const PopupMenuItem(value: 'start', child: Text('Start Service')),
              const PopupMenuItem(value: 'complete', child: Text('Complete')),
              const PopupMenuItem(value: 'cancel', child: Text('Cancel')),
            ],
          ),
        ],
      ),
      body: BlocConsumer<AppointmentsBloc, AppointmentsState>(
        listener: (context, state) {
          if (state is AppointmentUpdateSuccess) {
            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(state.message), backgroundColor: Colors.green));
          }
        },
        builder: (context, state) {
          if (state is AppointmentsLoading) return const LoadingIndicator();
          if (state is AppointmentsError) return CustomErrorWidget(message: state.message, onRetry: () => context.read<AppointmentsBloc>().add(AppointmentLoadByIdRequested(widget.appointmentId)));
          if (state is AppointmentDetailLoaded) {
            final appointment = state.appointment;
            return SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildHeader(appointment),
                  const SizedBox(height: 16),
                  _buildInfoSection('Customer', appointment.userId),
                  _buildInfoSection('Vehicle', appointment.vehicle?.toString() ?? 'N/A'),
                  _buildInfoSection('Service', appointment.service?.name ?? 'N/A'),
                  _buildInfoSection('Date', appointment.scheduledDateTime.toString().substring(0, 16)),
                  _buildInfoSection('Amount', appointment.formattedAmount),
                  if (appointment.assignedTechnicianName != null) _buildInfoSection('Assigned To', appointment.assignedTechnicianName!),
                  if (appointment.notes != null) _buildInfoSection('Notes', appointment.notes!),
                ],
              ),
            );
          }
          return const Center(child: Text('Unknown state'));
        },
      ),
    );
  }

  Widget _buildHeader(dynamic appointment) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Expanded(child: Text('Appointment #${appointment.id.substring(0, 8)}', style: Theme.of(context).textTheme.titleLarge)),
            AppointmentStatusBadge(status: appointment.status),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoSection(String label, String value) {
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: ListTile(title: Text(label, style: const TextStyle(fontWeight: FontWeight.bold)), subtitle: Text(value)),
    );
  }

  void _showCompleteDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Complete Appointment'),
        content: const Text('Mark this appointment as completed?'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              this.context.read<AppointmentsBloc>().add(AppointmentCompleteRequested(appointmentId: widget.appointmentId, actualCost: 0, mileage: 0));
            },
            child: const Text('Complete'),
          ),
        ],
      ),
    );
  }

  void _showCancelDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Cancel Appointment'),
        content: const Text('Are you sure you want to cancel this appointment?'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('No')),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              this.context.read<AppointmentsBloc>().add(AppointmentCancelRequested(appointmentId: widget.appointmentId, reason: 'Cancelled by admin'));
            },
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
            child: const Text('Cancel'),
          ),
        ],
      ),
    );
  }
}
