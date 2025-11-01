import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../data/repositories/service_admin_repository.dart';
import 'services_event.dart';
import 'services_state.dart';

/// Services BLoC
class ServicesBloc extends Bloc<ServicesEvent, ServicesState> {
  final ServiceAdminRepository _repository;

  ServicesBloc(this._repository) : super(const ServicesInitial()) {
    on<ServicesLoadRequested>(_onLoadServices);
    on<ServiceCreateRequested>(_onCreateService);
    on<ServiceUpdateRequested>(_onUpdateService);
    on<ServiceDeleteRequested>(_onDeleteService);
    on<ServiceToggleStatusRequested>(_onToggleStatus);
    on<ServicesRefreshRequested>(_onRefreshServices);
  }

  Future<void> _onLoadServices(
    ServicesLoadRequested event,
    Emitter<ServicesState> emit,
  ) async {
    try {
      emit(const ServicesLoading());

      final services = await _repository.getAllServices(
        category: event.category,
        search: event.search,
        page: event.page,
      );

      emit(ServicesLoaded(
        services: services,
        currentCategory: event.category,
        currentSearch: event.search,
        currentPage: event.page,
        hasMore: services.length >= 50,
      ));
    } catch (e) {
      emit(ServicesError('Failed to load services: ${e.toString()}'));
    }
  }

  Future<void> _onCreateService(
    ServiceCreateRequested event,
    Emitter<ServicesState> emit,
  ) async {
    try {
      emit(const ServiceOperationInProgress());

      await _repository.createService(
        name: event.name,
        description: event.description,
        category: event.category,
        price: event.price,
        durationMinutes: event.durationMinutes,
        features: event.features,
        isActive: event.isActive,
      );

      emit(const ServiceOperationSuccess('Service created successfully'));

      // Reload services
      add(const ServicesLoadRequested());
    } catch (e) {
      emit(ServicesError('Failed to create service: ${e.toString()}'));
    }
  }

  Future<void> _onUpdateService(
    ServiceUpdateRequested event,
    Emitter<ServicesState> emit,
  ) async {
    try {
      emit(const ServiceOperationInProgress());

      await _repository.updateService(
        id: event.id,
        name: event.name,
        description: event.description,
        category: event.category,
        price: event.price,
        durationMinutes: event.durationMinutes,
        features: event.features,
        isActive: event.isActive,
      );

      emit(const ServiceOperationSuccess('Service updated successfully'));

      // Reload services
      add(const ServicesLoadRequested());
    } catch (e) {
      emit(ServicesError('Failed to update service: ${e.toString()}'));
    }
  }

  Future<void> _onDeleteService(
    ServiceDeleteRequested event,
    Emitter<ServicesState> emit,
  ) async {
    try {
      emit(const ServiceOperationInProgress());

      await _repository.deleteService(event.id);

      emit(const ServiceOperationSuccess('Service deleted successfully'));

      // Reload services
      add(const ServicesLoadRequested());
    } catch (e) {
      emit(ServicesError('Failed to delete service: ${e.toString()}'));
    }
  }

  Future<void> _onToggleStatus(
    ServiceToggleStatusRequested event,
    Emitter<ServicesState> emit,
  ) async {
    try {
      await _repository.toggleServiceStatus(event.id, event.isActive);

      // Reload services
      add(const ServicesRefreshRequested());
    } catch (e) {
      emit(ServicesError('Failed to toggle service status: ${e.toString()}'));
    }
  }

  Future<void> _onRefreshServices(
    ServicesRefreshRequested event,
    Emitter<ServicesState> emit,
  ) async {
    final currentState = state;
    String? currentCategory;
    String? currentSearch;
    int currentPage = 1;

    if (currentState is ServicesLoaded) {
      currentCategory = currentState.currentCategory;
      currentSearch = currentState.currentSearch;
      currentPage = currentState.currentPage;
    }

    add(ServicesLoadRequested(
      category: currentCategory,
      search: currentSearch,
      page: currentPage,
    ));
  }
}
