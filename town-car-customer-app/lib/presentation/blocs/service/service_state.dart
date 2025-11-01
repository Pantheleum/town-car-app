import 'package:equatable/equatable.dart';
import '../../../data/models/service_model.dart';

/// Base class for service states
abstract class ServiceState extends Equatable {
  const ServiceState();

  @override
  List<Object?> get props => [];
}

/// Initial state
class ServiceInitial extends ServiceState {
  const ServiceInitial();
}

/// Loading state
class ServiceLoading extends ServiceState {
  const ServiceLoading();
}

/// State when services are loaded successfully
class ServicesLoaded extends ServiceState {
  final List<ServiceModel> services;
  final String? currentCategory;
  final String? currentSearch;
  final int currentPage;
  final bool hasMore;

  const ServicesLoaded({
    required this.services,
    this.currentCategory,
    this.currentSearch,
    this.currentPage = 1,
    this.hasMore = false,
  });

  @override
  List<Object?> get props => [
        services,
        currentCategory,
        currentSearch,
        currentPage,
        hasMore,
      ];

  ServicesLoaded copyWith({
    List<ServiceModel>? services,
    String? currentCategory,
    String? currentSearch,
    int? currentPage,
    bool? hasMore,
  }) {
    return ServicesLoaded(
      services: services ?? this.services,
      currentCategory: currentCategory ?? this.currentCategory,
      currentSearch: currentSearch ?? this.currentSearch,
      currentPage: currentPage ?? this.currentPage,
      hasMore: hasMore ?? this.hasMore,
    );
  }
}

/// State when a single service is loaded
class ServiceDetailsLoaded extends ServiceState {
  final ServiceModel service;

  const ServiceDetailsLoaded(this.service);

  @override
  List<Object?> get props => [service];
}

/// State when popular services are loaded
class PopularServicesLoaded extends ServiceState {
  final List<ServiceModel> services;

  const PopularServicesLoaded(this.services);

  @override
  List<Object?> get props => [services];
}

/// State when service categories are loaded
class ServiceCategoriesLoaded extends ServiceState {
  final List<String> categories;

  const ServiceCategoriesLoaded(this.categories);

  @override
  List<Object?> get props => [categories];
}

/// State when services are being searched
class ServiceSearching extends ServiceState {
  const ServiceSearching();
}

/// State when search results are loaded
class ServiceSearchResults extends ServiceState {
  final List<ServiceModel> services;
  final String query;

  const ServiceSearchResults(this.services, this.query);

  @override
  List<Object?> get props => [services, query];
}

/// Error state
class ServiceError extends ServiceState {
  final String message;
  final dynamic error;

  const ServiceError(this.message, {this.error});

  @override
  List<Object?> get props => [message, error];
}

/// Empty state when no services are available
class ServicesEmpty extends ServiceState {
  final String? category;
  final String? search;

  const ServicesEmpty({this.category, this.search});

  @override
  List<Object?> get props => [category, search];
}
