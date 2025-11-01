import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../blocs/appointments/appointments_bloc.dart';
import '../../blocs/appointments/appointments_event.dart';
import '../../blocs/appointments/appointments_state.dart';
import '../../widgets/loading_indicator.dart';
import '../../widgets/error_widget.dart';
import '../../widgets/appointment_card.dart';
import '../../widgets/admin_drawer.dart';

class AppointmentsListScreen extends StatefulWidget {
  const AppointmentsListScreen({super.key});

  @override
  State<AppointmentsListScreen> createState() => _AppointmentsListScreenState();
}

class _AppointmentsListScreenState extends State<AppointmentsListScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final _searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 5, vsync: this);
    context.read<AppointmentsBloc>().add(const AppointmentsLoadRequested());
  }

  @override
  void dispose() {
    _tabController.dispose();
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Appointments'),
        bottom: TabBar(
          controller: _tabController,
          isScrollable: true,
          tabs: const [
            Tab(text: 'All'),
            Tab(text: 'Scheduled'),
            Tab(text: 'In Progress'),
            Tab(text: 'Completed'),
            Tab(text: 'Cancelled'),
          ],
          onTap: (index) {
            final statusMap = {
              0: null,
              1: 'confirmed',
              2: 'in_progress',
              3: 'completed',
              4: 'cancelled',
            };
            context.read<AppointmentsBloc>().add(AppointmentsFilterByStatus(statusMap[index]));
          },
        ),
      ),
      drawer: const AdminDrawer(),
      body: Column(
        children: [
          _buildSearchBar(),
          Expanded(
            child: BlocBuilder<AppointmentsBloc, AppointmentsState>(
              builder: (context, state) {
                if (state is AppointmentsLoading) {
                  return const LoadingIndicator();
                }
                if (state is AppointmentsError) {
                  return CustomErrorWidget(message: state.message, onRetry: () => context.read<AppointmentsBloc>().add(const AppointmentsRefreshRequested()));
                }
                if (state is AppointmentsLoaded) {
                  if (state.appointments.isEmpty) {
                    return const EmptyStateWidget(title: 'No Appointments', message: 'There are no appointments to display.', icon: Icons.calendar_today_outlined);
                  }
                  return RefreshIndicator(
                    onRefresh: () async {
                      context.read<AppointmentsBloc>().add(const AppointmentsRefreshRequested());
                      await Future.delayed(const Duration(milliseconds: 500));
                    },
                    child: ListView.builder(
                      itemCount: state.appointments.length,
                      itemBuilder: (context, index) {
                        final appointment = state.appointments[index];
                        return AppointmentCard(
                          appointment: appointment,
                          onTap: () => Navigator.pushNamed(context, '/appointments/detail', arguments: appointment.id),
                        );
                      },
                    ),
                  );
                }
                return const Center(child: Text('Unknown state'));
              },
            ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(onPressed: () => Navigator.pushNamed(context, '/appointments/form'), child: const Icon(Icons.add)),
    );
  }

  Widget _buildSearchBar() {
    return Container(
      padding: const EdgeInsets.all(16),
      child: TextField(
        controller: _searchController,
        decoration: InputDecoration(
          hintText: 'Search appointments...',
          prefixIcon: const Icon(Icons.search),
          suffixIcon: _searchController.text.isNotEmpty
              ? IconButton(icon: const Icon(Icons.clear), onPressed: () {
                  _searchController.clear();
                  context.read<AppointmentsBloc>().add(const AppointmentsSearchRequested(''));
                })
              : null,
          border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
        ),
        onChanged: (value) => context.read<AppointmentsBloc>().add(AppointmentsSearchRequested(value)),
      ),
    );
  }
}
