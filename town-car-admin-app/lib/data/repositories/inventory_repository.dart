import '../../services/api_service.dart';
import '../models/inventory_model.dart';

/// Inventory Repository
class InventoryRepository {
  final ApiService _apiService;

  InventoryRepository(this._apiService);

  /// Get all inventory items
  Future<List<InventoryModel>> getAllInventory({
    String? search,
    String? category,
    int page = 1,
    int limit = 50,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'page': page.toString(),
        'limit': limit.toString(),
      };

      if (search != null && search.isNotEmpty) {
        queryParams['search'] = search;
      }
      if (category != null && category.isNotEmpty) {
        queryParams['category'] = category;
      }

      final response = await _apiService.get(
        '/inventory',
        queryParameters: queryParams,
      );

      final items = response.data['items'] as List?;
      if (items == null) return [];

      return items
          .map((json) => InventoryModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      throw Exception('Failed to load inventory: $e');
    }
  }

  /// Get inventory item by ID
  Future<InventoryModel> getInventoryById(String id) async {
    try {
      final response = await _apiService.get('/inventory/$id');

      return InventoryModel.fromJson(
          response.data['item'] as Map<String, dynamic>);
    } catch (e) {
      throw Exception('Failed to load inventory item: $e');
    }
  }

  /// Create inventory item
  Future<InventoryModel> createInventory({
    required String name,
    String? description,
    required String category,
    String? sku,
    required int quantity,
    required int minQuantity,
    required double unitPrice,
    String? supplier,
  }) async {
    try {
      final data = <String, dynamic>{
        'name': name,
        'category': category,
        'quantity': quantity,
        'min_quantity': minQuantity,
        'unit_price': unitPrice,
      };

      if (description != null) data['description'] = description;
      if (sku != null) data['sku'] = sku;
      if (supplier != null) data['supplier'] = supplier;

      final response = await _apiService.post('/inventory', data: data);

      return InventoryModel.fromJson(
          response.data['item'] as Map<String, dynamic>);
    } catch (e) {
      throw Exception('Failed to create inventory item: $e');
    }
  }

  /// Update inventory item
  Future<InventoryModel> updateInventory({
    required String id,
    String? name,
    String? description,
    String? category,
    String? sku,
    int? quantity,
    int? minQuantity,
    double? unitPrice,
    String? supplier,
  }) async {
    try {
      final data = <String, dynamic>{};

      if (name != null) data['name'] = name;
      if (description != null) data['description'] = description;
      if (category != null) data['category'] = category;
      if (sku != null) data['sku'] = sku;
      if (quantity != null) data['quantity'] = quantity;
      if (minQuantity != null) data['min_quantity'] = minQuantity;
      if (unitPrice != null) data['unit_price'] = unitPrice;
      if (supplier != null) data['supplier'] = supplier;

      final response = await _apiService.put('/inventory/$id', data: data);

      return InventoryModel.fromJson(
          response.data['item'] as Map<String, dynamic>);
    } catch (e) {
      throw Exception('Failed to update inventory item: $e');
    }
  }

  /// Delete inventory item
  Future<void> deleteInventory(String id) async {
    try {
      await _apiService.delete('/inventory/$id');
    } catch (e) {
      throw Exception('Failed to delete inventory item: $e');
    }
  }

  /// Update stock quantity
  Future<InventoryModel> updateStock({
    required String id,
    required int quantity,
  }) async {
    return await updateInventory(id: id, quantity: quantity);
  }
}
