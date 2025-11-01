import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../blocs/customers/customers_bloc.dart';
import '../../blocs/customers/customers_event.dart';
import '../../blocs/customers/customers_state.dart';
import '../../widgets/loading_indicator.dart';
import '../../widgets/error_widget.dart';
import '../../widgets/customer_card.dart';
import '../../widgets/admin_drawer.dart';

/// Customers List Screen
class CustomersListScreen extends StatefulWidget {
  const CustomersListScreen({super.key});

  @override
  State<CustomersListScreen> createState() => _CustomersListScreenState();
}

class _CustomersListScreenState extends State<CustomersListScreen> {
  final _searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    context.read<CustomersBloc>().add(const CustomersLoadRequested());
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Customers'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: () {
              context.read<CustomersBloc>().add(const CustomersRefreshRequested());
            },
          ),
        ],
      ),
      drawer: const AdminDrawer(),
      body: Column(
        children: [
          _buildSearchBar(),
          Expanded(
            child: BlocBuilder<CustomersBloc, CustomersState>(
              builder: (context, state) {
                if (state is CustomersLoading) {
                  return const LoadingIndicator();
                }

                if (state is CustomersError) {
                  return CustomErrorWidget(
                    message: state.message,
                    onRetry: () {
                      context.read<CustomersBloc>().add(const CustomersRefreshRequested());
                    },
                  );
                }

                if (state is CustomersLoaded) {
                  if (state.customers.isEmpty) {
                    return const EmptyStateWidget(
                      title: 'No Customers Found',
                      message: 'There are no customers in the system yet.',
                      icon: Icons.people_outline,
                    );
                  }

                  return RefreshIndicator(
                    onRefresh: () async {
                      context.read<CustomersBloc>().add(const CustomersRefreshRequested());
                      await Future.delayed(const Duration(milliseconds: 500));
                    },
                    child: ListView.builder(
                      itemCount: state.customers.length,
                      itemBuilder: (context, index) {
                        final customer = state.customers[index];
                        return CustomerCard(
                          customer: customer,
                          onTap: () {
                            Navigator.pushNamed(
                              context,
                              '/customers/detail',
                              arguments: customer.id,
                            );
                          },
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
    );
  }

  Widget _buildSearchBar() {
    return Container(
      padding: const EdgeInsets.all(16),
      child: TextField(
        controller: _searchController,
        decoration: InputDecoration(
          hintText: 'Search by name, email, or phone...',
          prefixIcon: const Icon(Icons.search),
          suffixIcon: _searchController.text.isNotEmpty
              ? IconButton(
                  icon: const Icon(Icons.clear),
                  onPressed: () {
                    _searchController.clear();
                    context.read<CustomersBloc>().add(const CustomersSearchRequested(''));
                  },
                )
              : null,
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
          ),
        ),
        onChanged: (value) {
          context.read<CustomersBloc>().add(CustomersSearchRequested(value));
        },
      ),
    );
  }
}
