import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../blocs/customers/customers_bloc.dart';
import '../../blocs/customers/customers_event.dart';
import '../../blocs/customers/customers_state.dart';
import '../../widgets/loading_indicator.dart';
import '../../widgets/error_widget.dart';
import '../../widgets/confirmation_dialog.dart';

/// Customer Detail Screen
class CustomerDetailScreen extends StatefulWidget {
  final String customerId;

  const CustomerDetailScreen({
    super.key,
    required this.customerId,
  });

  @override
  State<CustomerDetailScreen> createState() => _CustomerDetailScreenState();
}

class _CustomerDetailScreenState extends State<CustomerDetailScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _loadCustomerData();
  }

  void _loadCustomerData() {
    final bloc = context.read<CustomersBloc>();
    bloc.add(CustomerLoadByIdRequested(widget.customerId));
    bloc.add(CustomerVehiclesLoadRequested(widget.customerId));
    bloc.add(CustomerAppointmentsLoadRequested(widget.customerId));
    bloc.add(CustomerPaymentsLoadRequested(widget.customerId));
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Customer Details'),
        actions: [
          PopupMenuButton<String>(
            onSelected: _handleMenuAction,
            itemBuilder: (context) => [
              const PopupMenuItem(
                value: 'activate',
                child: Text('Activate'),
              ),
              const PopupMenuItem(
                value: 'suspend',
                child: Text('Suspend'),
              ),
              const PopupMenuItem(
                value: 'deactivate',
                child: Text('Deactivate'),
              ),
            ],
          ),
        ],
      ),
      body: BlocConsumer<CustomersBloc, CustomersState>(
        listener: (context, state) {
          if (state is CustomerOperationSuccess) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text(state.message),
                backgroundColor: Colors.green,
              ),
            );
          }
        },
        builder: (context, state) {
          if (state is CustomersLoading) {
            return const LoadingIndicator();
          }

          if (state is CustomersError) {
            return CustomErrorWidget(
              message: state.message,
              onRetry: _loadCustomerData,
            );
          }

          if (state is CustomerDetailsLoaded) {
            return Column(
              children: [
                _buildHeader(state),
                _buildStatistics(state),
                _buildTabs(),
                Expanded(
                  child: TabBarView(
                    controller: _tabController,
                    children: [
                      _buildVehiclesTab(state),
                      _buildAppointmentsTab(state),
                      _buildPaymentsTab(state),
                    ],
                  ),
                ),
              ],
            );
          }

          return const Center(child: Text('Unknown state'));
        },
      ),
    );
  }

  Widget _buildHeader(CustomerDetailsLoaded state) {
    final customer = state.customer;
    return Container(
      padding: const EdgeInsets.all(16),
      color: Theme.of(context).primaryColor.withOpacity(0.1),
      child: Row(
        children: [
          CircleAvatar(
            radius: 40,
            backgroundColor: Theme.of(context).primaryColor,
            child: Text(
              _getInitials(customer.name),
              style: const TextStyle(
                color: Colors.white,
                fontSize: 28,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  customer.name,
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                ),
                const SizedBox(height: 4),
                Row(
                  children: [
                    const Icon(Icons.email, size: 16),
                    const SizedBox(width: 4),
                    Expanded(
                      child: Text(
                        customer.email,
                        style: Theme.of(context).textTheme.bodyMedium,
                      ),
                    ),
                  ],
                ),
                if (customer.phone != null && customer.phone!.isNotEmpty)
                  Row(
                    children: [
                      const Icon(Icons.phone, size: 16),
                      const SizedBox(width: 4),
                      Text(
                        customer.phone!,
                        style: Theme.of(context).textTheme.bodyMedium,
                      ),
                      const SizedBox(width: 8),
                      InkWell(
                        onTap: () => _makePhoneCall(customer.phone!),
                        child: const Icon(Icons.call, size: 20, color: Colors.blue),
                      ),
                    ],
                  ),
              ],
            ),
          ),
          _buildStatusBadge(customer.status),
        ],
      ),
    );
  }

  Widget _buildStatistics(CustomerDetailsLoaded state) {
    return Container(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          Expanded(
            child: _buildStatCard(
              'Vehicles',
              '${state.vehicles?.length ?? 0}',
              Icons.directions_car,
              Colors.blue,
            ),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: _buildStatCard(
              'Appointments',
              '${state.appointments?.length ?? 0}',
              Icons.calendar_today,
              Colors.orange,
            ),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: _buildStatCard(
              'Payments',
              '${state.payments?.length ?? 0}',
              Icons.payment,
              Colors.green,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatCard(String label, String value, IconData icon, Color color) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          children: [
            Icon(icon, color: color, size: 32),
            const SizedBox(height: 8),
            Text(
              value,
              style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
            ),
            Text(
              label,
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTabs() {
    return TabBar(
      controller: _tabController,
      labelColor: Theme.of(context).primaryColor,
      tabs: const [
        Tab(text: 'Vehicles'),
        Tab(text: 'Appointments'),
        Tab(text: 'Payments'),
      ],
    );
  }

  Widget _buildVehiclesTab(CustomerDetailsLoaded state) {
    if (state.vehicles == null) {
      return const LoadingIndicator();
    }

    if (state.vehicles!.isEmpty) {
      return const EmptyStateWidget(
        title: 'No Vehicles',
        message: 'This customer has not registered any vehicles yet.',
        icon: Icons.directions_car_outlined,
      );
    }

    return ListView.builder(
      itemCount: state.vehicles!.length,
      itemBuilder: (context, index) {
        final vehicle = state.vehicles![index];
        return ListTile(
          leading: const Icon(Icons.directions_car),
          title: Text('${vehicle.make} ${vehicle.model}'),
          subtitle: Text('${vehicle.year} - ${vehicle.licensePlate}'),
          trailing: Text(vehicle.color),
        );
      },
    );
  }

  Widget _buildAppointmentsTab(CustomerDetailsLoaded state) {
    if (state.appointments == null) {
      return const LoadingIndicator();
    }

    if (state.appointments!.isEmpty) {
      return const EmptyStateWidget(
        title: 'No Appointments',
        message: 'This customer has not made any appointments yet.',
        icon: Icons.calendar_today_outlined,
      );
    }

    return ListView.builder(
      itemCount: state.appointments!.length,
      itemBuilder: (context, index) {
        final appointment = state.appointments![index];
        return ListTile(
          leading: const Icon(Icons.event),
          title: Text(appointment.service?.name ?? 'Service'),
          subtitle: Text(
            '${appointment.scheduledDateTime.toString().substring(0, 16)} - ${appointment.status}',
          ),
          trailing: Text(appointment.formattedAmount),
        );
      },
    );
  }

  Widget _buildPaymentsTab(CustomerDetailsLoaded state) {
    if (state.payments == null) {
      return const LoadingIndicator();
    }

    if (state.payments!.isEmpty) {
      return const EmptyStateWidget(
        title: 'No Payments',
        message: 'This customer has not made any payments yet.',
        icon: Icons.payment_outlined,
      );
    }

    return ListView.builder(
      itemCount: state.payments!.length,
      itemBuilder: (context, index) {
        final payment = state.payments![index];
        return ListTile(
          leading: const Icon(Icons.payment),
          title: Text(payment.paymentMethod),
          subtitle: Text(payment.createdAt.toString().substring(0, 16)),
          trailing: Text('\$${payment.amount.toStringAsFixed(2)}'),
        );
      },
    );
  }

  Widget _buildStatusBadge(String status) {
    Color statusColor;
    String statusText;

    switch (status.toUpperCase()) {
      case 'ACTIVE':
        statusColor = Colors.green;
        statusText = 'Active';
        break;
      case 'INACTIVE':
        statusColor = Colors.grey;
        statusText = 'Inactive';
        break;
      case 'SUSPENDED':
        statusColor = Colors.orange;
        statusText = 'Suspended';
        break;
      default:
        statusColor = Colors.grey;
        statusText = status;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: statusColor.withOpacity(0.1),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: statusColor),
      ),
      child: Text(
        statusText,
        style: TextStyle(
          color: statusColor,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }

  void _handleMenuAction(String action) async {
    final confirmed = await ConfirmationDialog.show(
      context,
      title: 'Confirm Action',
      message: 'Are you sure you want to $action this customer?',
      confirmText: action.toUpperCase(),
      isDangerous: action != 'activate',
    );

    if (confirmed == true && mounted) {
      context.read<CustomersBloc>().add(
            CustomerStatusUpdateRequested(
              customerId: widget.customerId,
              status: action.toUpperCase(),
            ),
          );
    }
  }

  void _makePhoneCall(String phoneNumber) async {
    final uri = Uri.parse('tel:$phoneNumber');
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    }
  }

  String _getInitials(String name) {
    final parts = name.trim().split(' ');
    if (parts.isEmpty) return '?';
    if (parts.length == 1) return parts[0][0].toUpperCase();
    return '${parts[0][0]}${parts[parts.length - 1][0]}'.toUpperCase();
  }
}
