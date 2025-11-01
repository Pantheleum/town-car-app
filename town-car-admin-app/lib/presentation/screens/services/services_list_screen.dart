import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../blocs/services/services_bloc.dart';
import '../../blocs/services/services_event.dart';
import '../../blocs/services/services_state.dart';
import '../../widgets/loading_indicator.dart';
import '../../widgets/error_widget.dart';
import '../../widgets/service_card.dart';
import '../../widgets/admin_drawer.dart';
import '../../widgets/confirmation_dialog.dart';
import 'service_form_screen.dart';

/// Services List Screen
class ServicesListScreen extends StatefulWidget {
  const ServicesListScreen({super.key});

  @override
  State<ServicesListScreen> createState() => _ServicesListScreenState();
}

class _ServicesListScreenState extends State<ServicesListScreen> {
  @override
  void initState() {
    super.initState();
    context.read<ServicesBloc>().add(const ServicesLoadRequested());
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Services'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: () {
              context.read<ServicesBloc>().add(const ServicesRefreshRequested());
            },
          ),
        ],
      ),
      drawer: const AdminDrawer(),
      body: BlocConsumer<ServicesBloc, ServicesState>(
        listener: (context, state) {
          if (state is ServiceOperationSuccess) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text(state.message),
                backgroundColor: Colors.green,
              ),
            );
          }
        },
        builder: (context, state) {
          if (state is ServicesLoading) {
            return const LoadingIndicator();
          }

          if (state is ServicesError) {
            return CustomErrorWidget(
              message: state.message,
              onRetry: () {
                context.read<ServicesBloc>().add(const ServicesRefreshRequested());
              },
            );
          }

          if (state is ServicesLoaded) {
            if (state.services.isEmpty) {
              return const EmptyStateWidget(
                title: 'No Services Found',
                message: 'There are no services in the system yet.',
                icon: Icons.build_outlined,
              );
            }

            // Group services by category
            final groupedServices = <String, List>{};
            for (final service in state.services) {
              groupedServices.putIfAbsent(service.category, () => []).add(service);
            }

            return RefreshIndicator(
              onRefresh: () async {
                context.read<ServicesBloc>().add(const ServicesRefreshRequested());
                await Future.delayed(const Duration(milliseconds: 500));
              },
              child: ListView.builder(
                itemCount: groupedServices.length,
                itemBuilder: (context, index) {
                  final category = groupedServices.keys.elementAt(index);
                  final services = groupedServices[category]!;

                  return Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Padding(
                        padding: const EdgeInsets.all(16),
                        child: Text(
                          category,
                          style: Theme.of(context).textTheme.titleLarge?.copyWith(
                                fontWeight: FontWeight.bold,
                              ),
                        ),
                      ),
                      ...services.map((service) => ServiceCard(
                            service: service,
                            onEdit: () => _navigateToForm(service),
                            onDelete: () => _confirmDelete(service.id),
                            onToggleActive: (value) {
                              context.read<ServicesBloc>().add(
                                    ServiceToggleStatusRequested(
                                      id: service.id,
                                      isActive: value,
                                    ),
                                  );
                            },
                          )),
                    ],
                  );
                },
              ),
            );
          }

          return const Center(child: Text('Unknown state'));
        },
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _navigateToForm(null),
        child: const Icon(Icons.add),
      ),
    );
  }

  void _navigateToForm(dynamic service) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => ServiceFormScreen(service: service),
      ),
    );
  }

  void _confirmDelete(String id) async {
    final confirmed = await ConfirmationDialog.show(
      context,
      title: 'Delete Service',
      message: 'Are you sure you want to delete this service?',
      confirmText: 'Delete',
      isDangerous: true,
    );

    if (confirmed == true && mounted) {
      context.read<ServicesBloc>().add(ServiceDeleteRequested(id));
    }
  }
}
