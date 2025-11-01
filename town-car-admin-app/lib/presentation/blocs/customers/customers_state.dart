import 'package:equatable/equatable.dart';
import '../../../data/models/user_model.dart';
import '../../../data/models/vehicle_model.dart';
import '../../../data/models/appointment_model.dart';
import '../../../data/models/payment_model.dart';

/// Base state for Customers BLoC
abstract class CustomersState extends Equatable {
  const CustomersState();

  @override
  List<Object?> get props => [];
}

/// Initial state
class CustomersInitial extends CustomersState {
  const CustomersInitial();
}

/// Loading state
class CustomersLoading extends CustomersState {
  const CustomersLoading();
}

/// Customers loaded successfully
class CustomersLoaded extends CustomersState {
  final List<UserModel> customers;
  final String? currentSearch;
  final int currentPage;
  final bool hasMore;

  const CustomersLoaded({
    required this.customers,
    this.currentSearch,
    this.currentPage = 1,
    this.hasMore = false,
  });

  @override
  List<Object?> get props => [customers, currentSearch, currentPage, hasMore];
}

/// Customer details loaded
class CustomerDetailsLoaded extends CustomersState {
  final UserModel customer;
  final List<VehicleModel>? vehicles;
  final List<AppointmentModel>? appointments;
  final List<PaymentModel>? payments;

  const CustomerDetailsLoaded({
    required this.customer,
    this.vehicles,
    this.appointments,
    this.payments,
  });

  CustomerDetailsLoaded copyWith({
    UserModel? customer,
    List<VehicleModel>? vehicles,
    List<AppointmentModel>? appointments,
    List<PaymentModel>? payments,
  }) {
    return CustomerDetailsLoaded(
      customer: customer ?? this.customer,
      vehicles: vehicles ?? this.vehicles,
      appointments: appointments ?? this.appointments,
      payments: payments ?? this.payments,
    );
  }

  @override
  List<Object?> get props => [customer, vehicles, appointments, payments];
}

/// Customer updating
class CustomerUpdating extends CustomersState {
  const CustomerUpdating();
}

/// Customer operation success
class CustomerOperationSuccess extends CustomersState {
  final String message;

  const CustomerOperationSuccess(this.message);

  @override
  List<Object?> get props => [message];
}

/// Error state
class CustomersError extends CustomersState {
  final String message;

  const CustomersError(this.message);

  @override
  List<Object?> get props => [message];
}
