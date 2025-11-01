import 'package:equatable/equatable.dart';
import '../../../data/models/inventory_model.dart';

abstract class InventoryState extends Equatable {
  const InventoryState();
  @override
  List<Object?> get props => [];
}

class InventoryInitial extends InventoryState {
  const InventoryInitial();
}

class InventoryLoading extends InventoryState {
  const InventoryLoading();
}

class InventoryLoaded extends InventoryState {
  final List<InventoryModel> items;
  final String? currentSearch;
  final String? currentCategory;
  final int currentPage;
  final bool hasMore;
  const InventoryLoaded({required this.items, this.currentSearch, this.currentCategory, this.currentPage = 1, this.hasMore = false});
  @override
  List<Object?> get props => [items, currentSearch, currentCategory, currentPage, hasMore];
}

class InventoryOperationSuccess extends InventoryState {
  final String message;
  const InventoryOperationSuccess(this.message);
  @override
  List<Object?> get props => [message];
}

class InventoryError extends InventoryState {
  final String message;
  const InventoryError(this.message);
  @override
  List<Object?> get props => [message];
}
