import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../data/repositories/service_repository.dart';
import '../../../services/api_service.dart';
import '../../../services/storage_service.dart';
import '../../blocs/service/service_bloc.dart';
import '../../blocs/service/service_event.dart';
import '../../blocs/service/service_state.dart';
import '../../widgets/shimmer_loading.dart';
import '../../../core/errors/error_handler.dart';

class ServicesListScreen extends StatefulWidget {
  const ServicesListScreen({super.key});

  @override
  State<ServicesListScreen> createState() => _ServicesListScreenState();
}

class _ServicesListScreenState extends State<ServicesListScreen> {
  final TextEditingController _searchController = TextEditingController();
  String? _selectedCategory;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (context) {
        final storageService = StorageService();
        final apiService = ApiService(storageService);
        final serviceRepository = ServiceRepository(apiService);
        return ServiceBloc(serviceRepository)..add(const LoadServices());
      },
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Services'),
          actions: [
            IconButton(
              icon: const Icon(Icons.filter_list),
              onPressed: () => _showFilterDialog(context),
            ),
          ],
        ),
        body: Column(
          children: [
            // Search bar
            Padding(
              padding: const EdgeInsets.all(16.0),
              child: TextField(
                controller: _searchController,
                decoration: InputDecoration(
                  hintText: 'Search services...',
                  prefixIcon: const Icon(Icons.search),
                  suffixIcon: _searchController.text.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.clear),
                          onPressed: () {
                            _searchController.clear();
                            context.read<ServiceBloc>().add(const ClearServiceFilters());
                          },
                        )
                      : null,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                onChanged: (value) {
                  if (value.isEmpty) {
                    context.read<ServiceBloc>().add(const LoadServices());
                  }
                },
                onSubmitted: (value) {
                  if (value.isNotEmpty) {
                    context.read<ServiceBloc>().add(SearchServices(value));
                  }
                },
              ),
            ),

            // Category filter chips
            if (_selectedCategory != null)
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16.0),
                child: Row(
                  children: [
                    Chip(
                      label: Text(_selectedCategory!),
                      onDeleted: () {
                        setState(() => _selectedCategory = null);
                        context.read<ServiceBloc>().add(const FilterServicesByCategory(null));
                      },
                    ),
                  ],
                ),
              ),

            // Services list
            Expanded(
              child: BlocConsumer<ServiceBloc, ServiceState>(
                listener: (context, state) {
                  if (state is ServiceError) {
                    ErrorHandler.showErrorSnackBar(context, state.error);
                  }
                },
                builder: (context, state) {
                  if (state is ServiceLoading || state is ServiceSearching) {
                    return GridView.builder(
                      padding: const EdgeInsets.all(16),
                      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                        crossAxisCount: 2,
                        childAspectRatio: 0.75,
                        crossAxisSpacing: 12,
                        mainAxisSpacing: 12,
                      ),
                      itemCount: 6,
                      itemBuilder: (context, index) => const ServiceCardShimmer(),
                    );
                  }

                  if (state is ServicesEmpty) {
                    return Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(
                            Icons.search_off,
                            size: 80,
                            color: Colors.grey[400],
                          ),
                          const SizedBox(height: 16),
                          Text(
                            state.search != null
                                ? 'No services found for "${state.search}"'
                                : state.category != null
                                    ? 'No services in "${state.category}"'
                                    : 'No services available',
                            style: Theme.of(context).textTheme.titleLarge?.copyWith(
                                  color: Colors.grey[600],
                                ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            'Try adjusting your search or filters',
                            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                  color: Colors.grey[500],
                                ),
                          ),
                        ],
                      ),
                    );
                  }

                  List<dynamic> services = [];
                  if (state is ServicesLoaded) {
                    services = state.services;
                  } else if (state is ServiceSearchResults) {
                    services = state.services;
                  }

                  if (services.isEmpty) {
                    return const Center(child: Text('No services available'));
                  }

                  return RefreshIndicator(
                    onRefresh: () async {
                      context.read<ServiceBloc>().add(const RefreshServices());
                    },
                    child: GridView.builder(
                      padding: const EdgeInsets.all(16),
                      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                        crossAxisCount: 2,
                        childAspectRatio: 0.75,
                        crossAxisSpacing: 12,
                        mainAxisSpacing: 12,
                      ),
                      itemCount: services.length,
                      itemBuilder: (context, index) {
                        final service = services[index];
                        return Card(
                          clipBehavior: Clip.antiAlias,
                          child: InkWell(
                            onTap: () {
                              Navigator.pushNamed(
                                context,
                                '/service-details',
                                arguments: service.id,
                              );
                            },
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                // Service image
                                Container(
                                  height: 120,
                                  color: Colors.grey[200],
                                  child: service.imageUrl != null
                                      ? Image.network(
                                          service.imageUrl!,
                                          fit: BoxFit.cover,
                                          width: double.infinity,
                                          errorBuilder: (context, error, stackTrace) {
                                            return const Icon(
                                              Icons.car_repair,
                                              size: 50,
                                            );
                                          },
                                        )
                                      : const Center(
                                          child: Icon(
                                            Icons.car_repair,
                                            size: 50,
                                          ),
                                        ),
                                ),
                                // Service info
                                Expanded(
                                  child: Padding(
                                    padding: const EdgeInsets.all(12.0),
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          service.name,
                                          style: const TextStyle(
                                            fontWeight: FontWeight.bold,
                                            fontSize: 14,
                                          ),
                                          maxLines: 2,
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                        const SizedBox(height: 4),
                                        Text(
                                          service.category,
                                          style: TextStyle(
                                            fontSize: 12,
                                            color: Colors.grey[600],
                                          ),
                                        ),
                                        const Spacer(),
                                        Row(
                                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                          children: [
                                            Text(
                                              service.formattedPrice,
                                              style: TextStyle(
                                                fontWeight: FontWeight.bold,
                                                color: Theme.of(context).primaryColor,
                                                fontSize: 16,
                                              ),
                                            ),
                                            Text(
                                              service.formattedDuration,
                                              style: TextStyle(
                                                fontSize: 12,
                                                color: Colors.grey[600],
                                              ),
                                            ),
                                          ],
                                        ),
                                      ],
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showFilterDialog(BuildContext context) {
    showDialog(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: const Text('Filter Services'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('Select Category:'),
            const SizedBox(height: 16),
            Wrap(
              spacing: 8,
              children: [
                'All',
                'Oil Change',
                'Tire Service',
                'Brake Service',
                'Engine Diagnostics',
                'Transmission',
                'Battery',
              ].map((category) {
                return ChoiceChip(
                  label: Text(category),
                  selected: _selectedCategory == category || (category == 'All' && _selectedCategory == null),
                  onSelected: (selected) {
                    setState(() {
                      _selectedCategory = category == 'All' ? null : category;
                    });
                    Navigator.pop(dialogContext);
                    context.read<ServiceBloc>().add(
                          FilterServicesByCategory(_selectedCategory),
                        );
                  },
                );
              }).toList(),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext),
            child: const Text('Close'),
          ),
        ],
      ),
    );
  }
}
