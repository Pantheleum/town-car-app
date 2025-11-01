import 'package:equatable/equatable.dart';

/// Inventory model
class InventoryModel extends Equatable {
  final String id;
  final String name;
  final String? description;
  final String category;
  final String? sku;
  final int quantity;
  final int minQuantity;
  final double unitPrice;
  final String? supplier;
  final String? imageUrl;
  final DateTime? lastRestocked;
  final DateTime createdAt;
  final DateTime? updatedAt;

  const InventoryModel({
    required this.id,
    required this.name,
    this.description,
    required this.category,
    this.sku,
    required this.quantity,
    required this.minQuantity,
    required this.unitPrice,
    this.supplier,
    this.imageUrl,
    this.lastRestocked,
    required this.createdAt,
    this.updatedAt,
  });

  bool get isLowStock => quantity <= minQuantity;
  bool get isOutOfStock => quantity == 0;
  bool get isInStock => quantity > 0;

  String get stockStatus {
    if (isOutOfStock) return 'Out of Stock';
    if (isLowStock) return 'Low Stock';
    return 'In Stock';
  }

  String get formattedUnitPrice => '\$${unitPrice.toStringAsFixed(2)}';
  String get formattedTotalValue =>
      '\$${(quantity * unitPrice).toStringAsFixed(2)}';

  /// Create InventoryModel from JSON
  factory InventoryModel.fromJson(Map<String, dynamic> json) {
    return InventoryModel(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String?,
      category: json['category'] as String,
      sku: json['sku'] as String?,
      quantity: json['quantity'] as int,
      minQuantity: json['min_quantity'] as int,
      unitPrice: (json['unit_price'] as num).toDouble(),
      supplier: json['supplier'] as String?,
      imageUrl: json['image_url'] as String?,
      lastRestocked: json['last_restocked'] != null
          ? DateTime.parse(json['last_restocked'] as String)
          : null,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'] as String)
          : null,
    );
  }

  /// Convert InventoryModel to JSON
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'category': category,
      'sku': sku,
      'quantity': quantity,
      'min_quantity': minQuantity,
      'unit_price': unitPrice,
      'supplier': supplier,
      'image_url': imageUrl,
      'last_restocked': lastRestocked?.toIso8601String(),
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt?.toIso8601String(),
    };
  }

  /// Copy with method
  InventoryModel copyWith({
    String? id,
    String? name,
    String? description,
    String? category,
    String? sku,
    int? quantity,
    int? minQuantity,
    double? unitPrice,
    String? supplier,
    String? imageUrl,
    DateTime? lastRestocked,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return InventoryModel(
      id: id ?? this.id,
      name: name ?? this.name,
      description: description ?? this.description,
      category: category ?? this.category,
      sku: sku ?? this.sku,
      quantity: quantity ?? this.quantity,
      minQuantity: minQuantity ?? this.minQuantity,
      unitPrice: unitPrice ?? this.unitPrice,
      supplier: supplier ?? this.supplier,
      imageUrl: imageUrl ?? this.imageUrl,
      lastRestocked: lastRestocked ?? this.lastRestocked,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  List<Object?> get props => [
        id,
        name,
        description,
        category,
        sku,
        quantity,
        minQuantity,
        unitPrice,
        supplier,
        imageUrl,
        lastRestocked,
        createdAt,
        updatedAt,
      ];
}
