import 'package:equatable/equatable.dart';

abstract class InventoryEvent extends Equatable {
  const InventoryEvent();
  @override
  List<Object?> get props => [];
}

class InventoryLoadRequested extends InventoryEvent {
  final String? search;
  final String? category;
  final int page;
  const InventoryLoadRequested({this.search, this.category, this.page = 1});
  @override
  List<Object?> get props => [search, category, page];
}

class InventoryCreateRequested extends InventoryEvent {
  final String name;
  final String? description;
  final String category;
  final String? sku;
  final int quantity;
  final int minQuantity;
  final double unitPrice;
  final String? supplier;
  const InventoryCreateRequested({required this.name, this.description, required this.category, this.sku, required this.quantity, required this.minQuantity, required this.unitPrice, this.supplier});
  @override
  List<Object?> get props => [name, description, category, sku, quantity, minQuantity, unitPrice, supplier];
}

class InventoryUpdateRequested extends InventoryEvent {
  final String id;
  final String? name;
  final String? description;
  final String? category;
  final String? sku;
  final int? quantity;
  final int? minQuantity;
  final double? unitPrice;
  final String? supplier;
  const InventoryUpdateRequested({required this.id, this.name, this.description, this.category, this.sku, this.quantity, this.minQuantity, this.unitPrice, this.supplier});
  @override
  List<Object?> get props => [id, name, description, category, sku, quantity, minQuantity, unitPrice, supplier];
}

class InventoryDeleteRequested extends InventoryEvent {
  final String id;
  const InventoryDeleteRequested(this.id);
  @override
  List<Object?> get props => [id];
}

class InventoryRefreshRequested extends InventoryEvent {
  const InventoryRefreshRequested();
}
