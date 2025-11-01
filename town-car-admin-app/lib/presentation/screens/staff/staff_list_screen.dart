import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../blocs/staff/staff_bloc.dart';
import '../../blocs/staff/staff_event.dart';
import '../../blocs/staff/staff_state.dart';
import '../../widgets/loading_indicator.dart';
import '../../widgets/error_widget.dart';
import '../../widgets/admin_drawer.dart';

class StaffListScreen extends StatefulWidget {
  const StaffListScreen({super.key});

  @override
  State<StaffListScreen> createState() => _StaffListScreenState();
}

class _StaffListScreenState extends State<StaffListScreen> {
  @override
  void initState() {
    super.initState();
    context.read<StaffBloc>().add(const StaffLoadRequested());
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Staff'),
        actions: [
          IconButton(icon: const Icon(Icons.refresh), onPressed: () => context.read<StaffBloc>().add(const StaffRefreshRequested())),
        ],
      ),
      drawer: const AdminDrawer(),
      body: BlocBuilder<StaffBloc, StaffState>(
        builder: (context, state) {
          if (state is StaffLoading) return const LoadingIndicator();
          if (state is StaffError) return CustomErrorWidget(message: state.message, onRetry: () => context.read<StaffBloc>().add(const StaffRefreshRequested()));
          if (state is StaffLoaded) {
            if (state.staff.isEmpty) return const EmptyStateWidget(title: 'No Staff Members', message: 'There are no staff members in the system.', icon: Icons.person_outlined);
            return RefreshIndicator(
              onRefresh: () async {
                context.read<StaffBloc>().add(const StaffRefreshRequested());
                await Future.delayed(const Duration(milliseconds: 500));
              },
              child: ListView.builder(
                itemCount: state.staff.length,
                itemBuilder: (context, index) {
                  final staff = state.staff[index];
                  return Card(
                    margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    child: ListTile(
                      leading: CircleAvatar(child: Text(staff.name[0].toUpperCase())),
                      title: Text(staff.name),
                      subtitle: Text('${staff.email}\n${staff.role}'),
                      isThreeLine: true,
                      trailing: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(
                          color: staff.status == 'ACTIVE' ? Colors.green.withOpacity(0.1) : Colors.grey.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Text(staff.status, style: TextStyle(color: staff.status == 'ACTIVE' ? Colors.green : Colors.grey, fontSize: 12)),
                      ),
                      onTap: () => Navigator.pushNamed(context, '/staff/detail', arguments: staff.id),
                    ),
                  );
                },
              ),
            );
          }
          return const Center(child: Text('Unknown state'));
        },
      ),
    );
  }
}
