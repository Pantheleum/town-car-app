import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../data/repositories/service_repository.dart';
import '../../../core/errors/error_handler.dart';
import 'service_event.dart';
import 'service_state.dart';

/// BLoC for managing service-related state and business logic
class ServiceBloc extends Bloc<ServiceEvent, ServiceState> {
  final ServiceRepository _serviceRepository;
  String? _currentCategory;
  String? _currentSearch;

  ServiceBloc(this._serviceRepository) : super(const ServiceInitial()) {
    on<LoadServices>(_onLoadServices);
    on<LoadServiceById>(_onLoadServiceById);
    on<LoadPopularServices>(_onLoadPopularServices);
    on<LoadServiceCategories>(_onLoadServiceCategories);
    on<SearchServices>(_onSearchServices);
    on<FilterServicesByCategory>(_onFilterServicesByCategory);
    on<RefreshServices>(_onRefreshServices);
    on<ClearServiceFilters>(_onClearServiceFilters);
  }

  /// Load all services with optional filters
  Future<void> _onLoadServices(
    LoadServices event,
    Emitter<ServiceState> emit,
  ) async {
    emit(const ServiceLoading());
    try {
      final services = await _serviceRepository.getAllServices(
        category: event.category,
        search: event.search,
        page: event.page,
        limit: event.limit,
      );

      _currentCategory = event.category;
      _currentSearch = event.search;

      if (services.isEmpty) {
        emit(ServicesEmpty(
          category: event.category,
          search: event.search,
        ));
      } else {
        emit(ServicesLoaded(
          services: services,
          currentCategory: event.category,
          currentSearch: event.search,
          currentPage: event.page,
          hasMore: services.length >= event.limit,
        ));
      }
    } catch (e, stackTrace) {
      ErrorHandler.logError(e, stackTrace);
      emit(ServiceError(ErrorHandler.getErrorMessage(e), error: e));
    }
  }

  /// Load a specific service by ID
  Future<void> _onLoadServiceById(
    LoadServiceById event,
    Emitter<ServiceState> emit,
  ) async {
    emit(const ServiceLoading());
    try {
      final service = await _serviceRepository.getServiceById(event.serviceId);
      emit(ServiceDetailsLoaded(service));
    } catch (e, stackTrace) {
      ErrorHandler.logError(e, stackTrace);
      emit(ServiceError(ErrorHandler.getErrorMessage(e), error: e));
    }
  }

  /// Load popular services
  Future<void> _onLoadPopularServices(
    LoadPopularServices event,
    Emitter<ServiceState> emit,
  ) async {
    emit(const ServiceLoading());
    try {
      final services = await _serviceRepository.getPopularServices(
        limit: event.limit,
      );

      if (services.isEmpty) {
        emit(const ServicesEmpty());
      } else {
        emit(PopularServicesLoaded(services));
      }
    } catch (e, stackTrace) {
      ErrorHandler.logError(e, stackTrace);
      emit(ServiceError(ErrorHandler.getErrorMessage(e), error: e));
    }
  }

  /// Load service categories
  Future<void> _onLoadServiceCategories(
    LoadServiceCategories event,
    Emitter<ServiceState> emit,
  ) async {
    try {
      final categories = await _serviceRepository.getCategories();
      emit(ServiceCategoriesLoaded(categories));
    } catch (e, stackTrace) {
      ErrorHandler.logError(e, stackTrace);
      emit(ServiceError(ErrorHandler.getErrorMessage(e), error: e));
    }
  }

  /// Search services
  Future<void> _onSearchServices(
    SearchServices event,
    Emitter<ServiceState> emit,
  ) async {
    if (event.query.isEmpty) {
      add(const LoadServices());
      return;
    }

    emit(const ServiceSearching());
    try {
      final services = await _serviceRepository.searchServices(event.query);

      _currentSearch = event.query;

      if (services.isEmpty) {
        emit(ServicesEmpty(search: event.query));
      } else {
        emit(ServiceSearchResults(services, event.query));
      }
    } catch (e, stackTrace) {
      ErrorHandler.logError(e, stackTrace);
      emit(ServiceError(ErrorHandler.getErrorMessage(e), error: e));
    }
  }

  /// Filter services by category
  Future<void> _onFilterServicesByCategory(
    FilterServicesByCategory event,
    Emitter<ServiceState> emit,
  ) async {
    _currentCategory = event.category;
    add(LoadServices(
      category: event.category,
      search: _currentSearch,
    ));
  }

  /// Refresh services list
  Future<void> _onRefreshServices(
    RefreshServices event,
    Emitter<ServiceState> emit,
  ) async {
    add(LoadServices(
      category: _currentCategory,
      search: _currentSearch,
    ));
  }

  /// Clear service filters
  Future<void> _onClearServiceFilters(
    ClearServiceFilters event,
    Emitter<ServiceState> emit,
  ) async {
    _currentCategory = null;
    _currentSearch = null;
    add(const LoadServices());
  }
}
