import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../data/repositories/customer_repository.dart';
import 'customers_event.dart';
import 'customers_state.dart';

/// Customers BLoC
class CustomersBloc extends Bloc<CustomersEvent, CustomersState> {
  final CustomerRepository _repository;

  CustomersBloc(this._repository) : super(const CustomersInitial()) {
    on<CustomersLoadRequested>(_onLoadCustomers);
    on<CustomersSearchRequested>(_onSearchCustomers);
    on<CustomerLoadByIdRequested>(_onLoadCustomerById);
    on<CustomerVehiclesLoadRequested>(_onLoadCustomerVehicles);
    on<CustomerAppointmentsLoadRequested>(_onLoadCustomerAppointments);
    on<CustomerPaymentsLoadRequested>(_onLoadCustomerPayments);
    on<CustomerStatusUpdateRequested>(_onUpdateCustomerStatus);
    on<CustomersRefreshRequested>(_onRefreshCustomers);
  }

  Future<void> _onLoadCustomers(
    CustomersLoadRequested event,
    Emitter<CustomersState> emit,
  ) async {
    try {
      emit(const CustomersLoading());

      final customers = await _repository.getAllCustomers(
        search: event.search,
        page: event.page,
      );

      emit(CustomersLoaded(
        customers: customers,
        currentSearch: event.search,
        currentPage: event.page,
        hasMore: customers.length >= 20,
      ));
    } catch (e) {
      emit(CustomersError('Failed to load customers: ${e.toString()}'));
    }
  }

  Future<void> _onSearchCustomers(
    CustomersSearchRequested event,
    Emitter<CustomersState> emit,
  ) async {
    add(CustomersLoadRequested(search: event.query.isNotEmpty ? event.query : null));
  }

  Future<void> _onLoadCustomerById(
    CustomerLoadByIdRequested event,
    Emitter<CustomersState> emit,
  ) async {
    try {
      emit(const CustomersLoading());

      final customer = await _repository.getCustomerById(event.customerId);

      emit(CustomerDetailsLoaded(customer: customer));
    } catch (e) {
      emit(CustomersError('Failed to load customer: ${e.toString()}'));
    }
  }

  Future<void> _onLoadCustomerVehicles(
    CustomerVehiclesLoadRequested event,
    Emitter<CustomersState> emit,
  ) async {
    try {
      final currentState = state;
      if (currentState is! CustomerDetailsLoaded) return;

      final vehicles = await _repository.getCustomerVehicles(event.customerId);

      emit(currentState.copyWith(vehicles: vehicles));
    } catch (e) {
      emit(CustomersError('Failed to load customer vehicles: ${e.toString()}'));
    }
  }

  Future<void> _onLoadCustomerAppointments(
    CustomerAppointmentsLoadRequested event,
    Emitter<CustomersState> emit,
  ) async {
    try {
      final currentState = state;
      if (currentState is! CustomerDetailsLoaded) return;

      final appointments = await _repository.getCustomerAppointments(event.customerId);

      emit(currentState.copyWith(appointments: appointments));
    } catch (e) {
      emit(CustomersError('Failed to load customer appointments: ${e.toString()}'));
    }
  }

  Future<void> _onLoadCustomerPayments(
    CustomerPaymentsLoadRequested event,
    Emitter<CustomersState> emit,
  ) async {
    try {
      final currentState = state;
      if (currentState is! CustomerDetailsLoaded) return;

      final payments = await _repository.getCustomerPayments(event.customerId);

      emit(currentState.copyWith(payments: payments));
    } catch (e) {
      emit(CustomersError('Failed to load customer payments: ${e.toString()}'));
    }
  }

  Future<void> _onUpdateCustomerStatus(
    CustomerStatusUpdateRequested event,
    Emitter<CustomersState> emit,
  ) async {
    try {
      emit(const CustomerUpdating());

      await _repository.updateCustomerStatus(
        id: event.customerId,
        status: event.status,
        reason: event.reason,
      );

      emit(const CustomerOperationSuccess('Customer status updated successfully'));

      // Reload customer details
      add(CustomerLoadByIdRequested(event.customerId));
    } catch (e) {
      emit(CustomersError('Failed to update customer status: ${e.toString()}'));
    }
  }

  Future<void> _onRefreshCustomers(
    CustomersRefreshRequested event,
    Emitter<CustomersState> emit,
  ) async {
    final currentState = state;
    String? currentSearch;
    int currentPage = 1;

    if (currentState is CustomersLoaded) {
      currentSearch = currentState.currentSearch;
      currentPage = currentState.currentPage;
    }

    add(CustomersLoadRequested(
      search: currentSearch,
      page: currentPage,
    ));
  }
}
