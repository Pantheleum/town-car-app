import 'package:equatable/equatable.dart';
import '../../../data/models/service_model.dart';

/// Base state for Services BLoC
abstract class ServicesState extends Equatable {
  const ServicesState();

  @override
  List<Object?> get props => [];
}

/// Initial state
class ServicesInitial extends ServicesState {
  const ServicesInitial();
}

/// Loading state
class ServicesLoading extends ServicesState {
  const ServicesLoading();
}

/// Services loaded successfully
class ServicesLoaded extends ServicesState {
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
  List<Object?> get props => [services, currentCategory, currentSearch, currentPage, hasMore];
}

/// Service operation in progress
class ServiceOperationInProgress extends ServicesState {
  const ServiceOperationInProgress();
}

/// Service operation success
class ServiceOperationSuccess extends ServicesState {
  final String message;

  const ServiceOperationSuccess(this.message);

  @override
  List<Object?> get props => [message];
}

/// Error state
class ServicesError extends ServicesState {
  final String message;

  const ServicesError(this.message);

  @override
  List<Object?> get props => [message];
}
