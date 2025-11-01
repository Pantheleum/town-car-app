import 'package:equatable/equatable.dart';

/// Base class for service events
abstract class ServiceEvent extends Equatable {
  const ServiceEvent();

  @override
  List<Object?> get props => [];
}

/// Event to load all services
class LoadServices extends ServiceEvent {
  final String? category;
  final String? search;
  final int page;
  final int limit;

  const LoadServices({
    this.category,
    this.search,
    this.page = 1,
    this.limit = 20,
  });

  @override
  List<Object?> get props => [category, search, page, limit];
}

/// Event to load a specific service by ID
class LoadServiceById extends ServiceEvent {
  final String serviceId;

  const LoadServiceById(this.serviceId);

  @override
  List<Object?> get props => [serviceId];
}

/// Event to load popular services
class LoadPopularServices extends ServiceEvent {
  final int limit;

  const LoadPopularServices({this.limit = 5});

  @override
  List<Object?> get props => [limit];
}

/// Event to load service categories
class LoadServiceCategories extends ServiceEvent {
  const LoadServiceCategories();
}

/// Event to search services
class SearchServices extends ServiceEvent {
  final String query;

  const SearchServices(this.query);

  @override
  List<Object?> get props => [query];
}

/// Event to filter services by category
class FilterServicesByCategory extends ServiceEvent {
  final String? category;

  const FilterServicesByCategory(this.category);

  @override
  List<Object?> get props => [category];
}

/// Event to refresh services list
class RefreshServices extends ServiceEvent {
  const RefreshServices();
}

/// Event to clear service filters
class ClearServiceFilters extends ServiceEvent {
  const ClearServiceFilters();
}
