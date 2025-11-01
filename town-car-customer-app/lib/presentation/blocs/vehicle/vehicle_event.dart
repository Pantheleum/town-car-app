import 'package:equatable/equatable.dart';

/// Base class for vehicle events
abstract class VehicleEvent extends Equatable {
  const VehicleEvent();

  @override
  List<Object?> get props => [];
}

/// Event to load all vehicles for the current user
class LoadVehicles extends VehicleEvent {
  const LoadVehicles();
}

/// Event to load a specific vehicle by ID
class LoadVehicleById extends VehicleEvent {
  final String vehicleId;

  const LoadVehicleById(this.vehicleId);

  @override
  List<Object?> get props => [vehicleId];
}

/// Event to add a new vehicle
class AddVehicle extends VehicleEvent {
  final Map<String, dynamic> vehicleData;

  const AddVehicle(this.vehicleData);

  @override
  List<Object?> get props => [vehicleData];
}

/// Event to update an existing vehicle
class UpdateVehicle extends VehicleEvent {
  final String vehicleId;
  final Map<String, dynamic> vehicleData;

  const UpdateVehicle(this.vehicleId, this.vehicleData);

  @override
  List<Object?> get props => [vehicleId, vehicleData];
}

/// Event to delete a vehicle
class DeleteVehicle extends VehicleEvent {
  final String vehicleId;

  const DeleteVehicle(this.vehicleId);

  @override
  List<Object?> get props => [vehicleId];
}

/// Event to update vehicle mileage
class UpdateVehicleMileage extends VehicleEvent {
  final String vehicleId;
  final int mileage;

  const UpdateVehicleMileage(this.vehicleId, this.mileage);

  @override
  List<Object?> get props => [vehicleId, mileage];
}

/// Event to load service history for a vehicle
class LoadServiceHistory extends VehicleEvent {
  final String vehicleId;

  const LoadServiceHistory(this.vehicleId);

  @override
  List<Object?> get props => [vehicleId];
}

/// Event to refresh vehicles list
class RefreshVehicles extends VehicleEvent {
  const RefreshVehicles();
}
