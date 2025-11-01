import 'package:equatable/equatable.dart';
import '../../../data/models/vehicle_model.dart';

/// Base class for vehicle states
abstract class VehicleState extends Equatable {
  const VehicleState();

  @override
  List<Object?> get props => [];
}

/// Initial state
class VehicleInitial extends VehicleState {
  const VehicleInitial();
}

/// Loading state
class VehicleLoading extends VehicleState {
  const VehicleLoading();
}

/// State when vehicles are loaded successfully
class VehiclesLoaded extends VehicleState {
  final List<VehicleModel> vehicles;

  const VehiclesLoaded(this.vehicles);

  @override
  List<Object?> get props => [vehicles];
}

/// State when a single vehicle is loaded
class VehicleDetailsLoaded extends VehicleState {
  final VehicleModel vehicle;

  const VehicleDetailsLoaded(this.vehicle);

  @override
  List<Object?> get props => [vehicle];
}

/// State when vehicle is added successfully
class VehicleAdded extends VehicleState {
  final VehicleModel vehicle;

  const VehicleAdded(this.vehicle);

  @override
  List<Object?> get props => [vehicle];
}

/// State when vehicle is updated successfully
class VehicleUpdated extends VehicleState {
  final VehicleModel vehicle;

  const VehicleUpdated(this.vehicle);

  @override
  List<Object?> get props => [vehicle];
}

/// State when vehicle is deleted successfully
class VehicleDeleted extends VehicleState {
  final String vehicleId;

  const VehicleDeleted(this.vehicleId);

  @override
  List<Object?> get props => [vehicleId];
}

/// State when mileage is updated successfully
class MileageUpdated extends VehicleState {
  final VehicleModel vehicle;

  const MileageUpdated(this.vehicle);

  @override
  List<Object?> get props => [vehicle];
}

/// State when service history is loaded
class ServiceHistoryLoaded extends VehicleState {
  final String vehicleId;
  final List<Map<String, dynamic>> serviceHistory;

  const ServiceHistoryLoaded(this.vehicleId, this.serviceHistory);

  @override
  List<Object?> get props => [vehicleId, serviceHistory];
}

/// Error state
class VehicleError extends VehicleState {
  final String message;
  final dynamic error;

  const VehicleError(this.message, {this.error});

  @override
  List<Object?> get props => [message, error];
}

/// Empty state when no vehicles are available
class VehiclesEmpty extends VehicleState {
  const VehiclesEmpty();
}
