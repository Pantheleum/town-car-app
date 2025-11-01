import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../data/repositories/vehicle_repository.dart';
import '../../../core/errors/error_handler.dart';
import 'vehicle_event.dart';
import 'vehicle_state.dart';

/// BLoC for managing vehicle-related state and business logic
class VehicleBloc extends Bloc<VehicleEvent, VehicleState> {
  final VehicleRepository _vehicleRepository;

  VehicleBloc(this._vehicleRepository) : super(const VehicleInitial()) {
    on<LoadVehicles>(_onLoadVehicles);
    on<LoadVehicleById>(_onLoadVehicleById);
    on<AddVehicle>(_onAddVehicle);
    on<UpdateVehicle>(_onUpdateVehicle);
    on<DeleteVehicle>(_onDeleteVehicle);
    on<UpdateVehicleMileage>(_onUpdateVehicleMileage);
    on<LoadServiceHistory>(_onLoadServiceHistory);
    on<RefreshVehicles>(_onRefreshVehicles);
  }

  /// Load all vehicles for the current user
  Future<void> _onLoadVehicles(
    LoadVehicles event,
    Emitter<VehicleState> emit,
  ) async {
    emit(const VehicleLoading());
    try {
      final vehicles = await _vehicleRepository.getMyVehicles();

      if (vehicles.isEmpty) {
        emit(const VehiclesEmpty());
      } else {
        emit(VehiclesLoaded(vehicles));
      }
    } catch (e, stackTrace) {
      ErrorHandler.logError(e, stackTrace);
      emit(VehicleError(ErrorHandler.getErrorMessage(e), error: e));
    }
  }

  /// Load a specific vehicle by ID
  Future<void> _onLoadVehicleById(
    LoadVehicleById event,
    Emitter<VehicleState> emit,
  ) async {
    emit(const VehicleLoading());
    try {
      final vehicle = await _vehicleRepository.getVehicleById(event.vehicleId);
      emit(VehicleDetailsLoaded(vehicle));
    } catch (e, stackTrace) {
      ErrorHandler.logError(e, stackTrace);
      emit(VehicleError(ErrorHandler.getErrorMessage(e), error: e));
    }
  }

  /// Add a new vehicle
  Future<void> _onAddVehicle(
    AddVehicle event,
    Emitter<VehicleState> emit,
  ) async {
    emit(const VehicleLoading());
    try {
      final vehicle = await _vehicleRepository.addVehicle(event.vehicleData);
      emit(VehicleAdded(vehicle));

      // Reload all vehicles after adding
      add(const LoadVehicles());
    } catch (e, stackTrace) {
      ErrorHandler.logError(e, stackTrace);
      emit(VehicleError(ErrorHandler.getErrorMessage(e), error: e));
    }
  }

  /// Update an existing vehicle
  Future<void> _onUpdateVehicle(
    UpdateVehicle event,
    Emitter<VehicleState> emit,
  ) async {
    emit(const VehicleLoading());
    try {
      final vehicle = await _vehicleRepository.updateVehicle(
        event.vehicleId,
        event.vehicleData,
      );
      emit(VehicleUpdated(vehicle));

      // Reload all vehicles after updating
      add(const LoadVehicles());
    } catch (e, stackTrace) {
      ErrorHandler.logError(e, stackTrace);
      emit(VehicleError(ErrorHandler.getErrorMessage(e), error: e));
    }
  }

  /// Delete a vehicle
  Future<void> _onDeleteVehicle(
    DeleteVehicle event,
    Emitter<VehicleState> emit,
  ) async {
    emit(const VehicleLoading());
    try {
      await _vehicleRepository.deleteVehicle(event.vehicleId);
      emit(VehicleDeleted(event.vehicleId));

      // Reload all vehicles after deleting
      add(const LoadVehicles());
    } catch (e, stackTrace) {
      ErrorHandler.logError(e, stackTrace);
      emit(VehicleError(ErrorHandler.getErrorMessage(e), error: e));
    }
  }

  /// Update vehicle mileage
  Future<void> _onUpdateVehicleMileage(
    UpdateVehicleMileage event,
    Emitter<VehicleState> emit,
  ) async {
    emit(const VehicleLoading());
    try {
      final vehicle = await _vehicleRepository.updateMileage(
        event.vehicleId,
        event.mileage,
      );
      emit(MileageUpdated(vehicle));

      // Reload all vehicles after updating mileage
      add(const LoadVehicles());
    } catch (e, stackTrace) {
      ErrorHandler.logError(e, stackTrace);
      emit(VehicleError(ErrorHandler.getErrorMessage(e), error: e));
    }
  }

  /// Load service history for a vehicle
  Future<void> _onLoadServiceHistory(
    LoadServiceHistory event,
    Emitter<VehicleState> emit,
  ) async {
    emit(const VehicleLoading());
    try {
      final serviceHistory = await _vehicleRepository.getServiceHistory(
        event.vehicleId,
      );
      emit(ServiceHistoryLoaded(event.vehicleId, serviceHistory));
    } catch (e, stackTrace) {
      ErrorHandler.logError(e, stackTrace);
      emit(VehicleError(ErrorHandler.getErrorMessage(e), error: e));
    }
  }

  /// Refresh vehicles list
  Future<void> _onRefreshVehicles(
    RefreshVehicles event,
    Emitter<VehicleState> emit,
  ) async {
    // Use LoadVehicles logic for refresh
    add(const LoadVehicles());
  }
}
