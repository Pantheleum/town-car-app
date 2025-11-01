import 'package:equatable/equatable.dart';

/// Base event for Customers BLoC
abstract class CustomersEvent extends Equatable {
  const CustomersEvent();

  @override
  List<Object?> get props => [];
}

/// Load all customers
class CustomersLoadRequested extends CustomersEvent {
  final String? search;
  final int page;

  const CustomersLoadRequested({
    this.search,
    this.page = 1,
  });

  @override
  List<Object?> get props => [search, page];
}

/// Search customers
class CustomersSearchRequested extends CustomersEvent {
  final String query;

  const CustomersSearchRequested(this.query);

  @override
  List<Object?> get props => [query];
}

/// Load customer details
class CustomerLoadByIdRequested extends CustomersEvent {
  final String customerId;

  const CustomerLoadByIdRequested(this.customerId);

  @override
  List<Object?> get props => [customerId];
}

/// Load customer vehicles
class CustomerVehiclesLoadRequested extends CustomersEvent {
  final String customerId;

  const CustomerVehiclesLoadRequested(this.customerId);

  @override
  List<Object?> get props => [customerId];
}

/// Load customer appointments
class CustomerAppointmentsLoadRequested extends CustomersEvent {
  final String customerId;

  const CustomerAppointmentsLoadRequested(this.customerId);

  @override
  List<Object?> get props => [customerId];
}

/// Load customer payments
class CustomerPaymentsLoadRequested extends CustomersEvent {
  final String customerId;

  const CustomerPaymentsLoadRequested(this.customerId);

  @override
  List<Object?> get props => [customerId];
}

/// Update customer status
class CustomerStatusUpdateRequested extends CustomersEvent {
  final String customerId;
  final String status;
  final String? reason;

  const CustomerStatusUpdateRequested({
    required this.customerId,
    required this.status,
    this.reason,
  });

  @override
  List<Object?> get props => [customerId, status, reason];
}

/// Refresh customers list
class CustomersRefreshRequested extends CustomersEvent {
  const CustomersRefreshRequested();
}
