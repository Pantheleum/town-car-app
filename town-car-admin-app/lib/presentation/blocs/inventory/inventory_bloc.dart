import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../data/repositories/inventory_repository.dart';
import 'inventory_event.dart';
import 'inventory_state.dart';

class InventoryBloc extends Bloc<InventoryEvent, InventoryState> {
  final InventoryRepository _repository;

  InventoryBloc(this._repository) : super(const InventoryInitial()) {
    on<InventoryLoadRequested>(_onLoadInventory);
    on<InventoryCreateRequested>(_onCreateInventory);
    on<InventoryUpdateRequested>(_onUpdateInventory);
    on<InventoryDeleteRequested>(_onDeleteInventory);
    on<InventoryRefreshRequested>(_onRefreshInventory);
  }

  Future<void> _onLoadInventory(InventoryLoadRequested event, Emitter<InventoryState> emit) async {
    try {
      emit(const InventoryLoading());
      final items = await _repository.getAllInventory(search: event.search, category: event.category, page: event.page);
      emit(InventoryLoaded(items: items, currentSearch: event.search, currentCategory: event.category, currentPage: event.page, hasMore: items.length >= 50));
    } catch (e) {
      emit(InventoryError('Failed to load inventory: ${e.toString()}'));
    }
  }

  Future<void> _onCreateInventory(InventoryCreateRequested event, Emitter<InventoryState> emit) async {
    try {
      await _repository.createInventory(name: event.name, description: event.description, category: event.category, sku: event.sku, quantity: event.quantity, minQuantity: event.minQuantity, unitPrice: event.unitPrice, supplier: event.supplier);
      emit(const InventoryOperationSuccess('Inventory item created successfully'));
      add(const InventoryLoadRequested());
    } catch (e) {
      emit(InventoryError('Failed to create inventory item: ${e.toString()}'));
    }
  }

  Future<void> _onUpdateInventory(InventoryUpdateRequested event, Emitter<InventoryState> emit) async {
    try {
      await _repository.updateInventory(id: event.id, name: event.name, description: event.description, category: event.category, sku: event.sku, quantity: event.quantity, minQuantity: event.minQuantity, unitPrice: event.unitPrice, supplier: event.supplier);
      emit(const InventoryOperationSuccess('Inventory item updated successfully'));
      add(const InventoryLoadRequested());
    } catch (e) {
      emit(InventoryError('Failed to update inventory item: ${e.toString()}'));
    }
  }

  Future<void> _onDeleteInventory(InventoryDeleteRequested event, Emitter<InventoryState> emit) async {
    try {
      await _repository.deleteInventory(event.id);
      emit(const InventoryOperationSuccess('Inventory item deleted successfully'));
      add(const InventoryLoadRequested());
    } catch (e) {
      emit(InventoryError('Failed to delete inventory item: ${e.toString()}'));
    }
  }

  Future<void> _onRefreshInventory(InventoryRefreshRequested event, Emitter<InventoryState> emit) async {
    final currentState = state;
    String? currentSearch;
    String? currentCategory;
    int currentPage = 1;
    if (currentState is InventoryLoaded) {
      currentSearch = currentState.currentSearch;
      currentCategory = currentState.currentCategory;
      currentPage = currentState.currentPage;
    }
    add(InventoryLoadRequested(search: currentSearch, category: currentCategory, page: currentPage));
  }
}
