import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../blocs/inventory/inventory_bloc.dart';
import '../../blocs/inventory/inventory_event.dart';
import '../../blocs/inventory/inventory_state.dart';
import '../../widgets/loading_indicator.dart';
import '../../widgets/error_widget.dart';
import '../../widgets/admin_drawer.dart';
import '../../widgets/confirmation_dialog.dart';

class InventoryListScreen extends StatefulWidget {
  const InventoryListScreen({super.key});

  @override
  State<InventoryListScreen> createState() => _InventoryListScreenState();
}

class _InventoryListScreenState extends State<InventoryListScreen> {
  @override
  void initState() {
    super.initState();
    context.read<InventoryBloc>().add(const InventoryLoadRequested());
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Inventory'),
        actions: [
          IconButton(icon: const Icon(Icons.refresh), onPressed: () => context.read<InventoryBloc>().add(const InventoryRefreshRequested())),
        ],
      ),
      drawer: const AdminDrawer(),
      body: BlocConsumer<InventoryBloc, InventoryState>(
        listener: (context, state) {
          if (state is InventoryOperationSuccess) {
            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(state.message), backgroundColor: Colors.green));
          }
        },
        builder: (context, state) {
          if (state is InventoryLoading) return const LoadingIndicator();
          if (state is InventoryError) return CustomErrorWidget(message: state.message, onRetry: () => context.read<InventoryBloc>().add(const InventoryRefreshRequested()));
          if (state is InventoryLoaded) {
            if (state.items.isEmpty) return const EmptyStateWidget(title: 'No Inventory Items', message: 'There are no inventory items in the system.', icon: Icons.inventory_outlined);
            return RefreshIndicator(
              onRefresh: () async {
                context.read<InventoryBloc>().add(const InventoryRefreshRequested());
                await Future.delayed(const Duration(milliseconds: 500));
              },
              child: ListView.builder(
                itemCount: state.items.length,
                itemBuilder: (context, index) {
                  final item = state.items[index];
                  return Card(
                    margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    child: ListTile(
                      leading: Container(
                        width: 50,
                        height: 50,
                        decoration: BoxDecoration(
                          color: item.isLowStock ? Colors.red.withOpacity(0.1) : Colors.green.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Icon(Icons.inventory, color: item.isLowStock ? Colors.red : Colors.green),
                      ),
                      title: Text(item.name),
                      subtitle: Text('${item.category} - SKU: ${item.sku ?? "N/A"}\nQty: ${item.quantity} - ${item.formattedUnitPrice}'),
                      isThreeLine: true,
                      trailing: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Text(item.stockStatus, style: TextStyle(color: item.isLowStock ? Colors.red : Colors.green, fontWeight: FontWeight.bold)),
                          const SizedBox(height: 4),
                          IconButton(icon: const Icon(Icons.delete, size: 20), color: Colors.red, onPressed: () => _confirmDelete(item.id)),
                        ],
                      ),
                    ),
                  );
                },
              ),
            );
          }
          return const Center(child: Text('Unknown state'));
        },
      ),
      floatingActionButton: FloatingActionButton(onPressed: () => Navigator.pushNamed(context, '/inventory/form'), child: const Icon(Icons.add)),
    );
  }

  void _confirmDelete(String id) async {
    final confirmed = await ConfirmationDialog.show(context, title: 'Delete Item', message: 'Are you sure you want to delete this inventory item?', confirmText: 'Delete', isDangerous: true);
    if (confirmed == true && mounted) {
      context.read<InventoryBloc>().add(InventoryDeleteRequested(id));
    }
  }
}
