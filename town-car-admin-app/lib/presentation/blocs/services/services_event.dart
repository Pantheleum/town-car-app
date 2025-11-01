import 'package:equatable/equatable.dart';

/// Base event for Services BLoC
abstract class ServicesEvent extends Equatable {
  const ServicesEvent();

  @override
  List<Object?> get props => [];
}

/// Load all services
class ServicesLoadRequested extends ServicesEvent {
  final String? category;
  final String? search;
  final int page;

  const ServicesLoadRequested({
    this.category,
    this.search,
    this.page = 1,
  });

  @override
  List<Object?> get props => [category, search, page];
}

/// Create service
class ServiceCreateRequested extends ServicesEvent {
  final String name;
  final String description;
  final String category;
  final double price;
  final int durationMinutes;
  final List<String>? features;
  final bool isActive;

  const ServiceCreateRequested({
    required this.name,
    required this.description,
    required this.category,
    required this.price,
    required this.durationMinutes,
    this.features,
    this.isActive = true,
  });

  @override
  List<Object?> get props => [name, description, category, price, durationMinutes, features, isActive];
}

/// Update service
class ServiceUpdateRequested extends ServicesEvent {
  final String id;
  final String? name;
  final String? description;
  final String? category;
  final double? price;
  final int? durationMinutes;
  final List<String>? features;
  final bool? isActive;

  const ServiceUpdateRequested({
    required this.id,
    this.name,
    this.description,
    this.category,
    this.price,
    this.durationMinutes,
    this.features,
    this.isActive,
  });

  @override
  List<Object?> get props => [id, name, description, category, price, durationMinutes, features, isActive];
}

/// Delete service
class ServiceDeleteRequested extends ServicesEvent {
  final String id;

  const ServiceDeleteRequested(this.id);

  @override
  List<Object?> get props => [id];
}

/// Toggle service status
class ServiceToggleStatusRequested extends ServicesEvent {
  final String id;
  final bool isActive;

  const ServiceToggleStatusRequested({
    required this.id,
    required this.isActive,
  });

  @override
  List<Object?> get props => [id, isActive];
}

/// Refresh services
class ServicesRefreshRequested extends ServicesEvent {
  const ServicesRefreshRequested();
}
