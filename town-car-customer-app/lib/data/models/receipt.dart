import 'package:equatable/equatable.dart';
import 'appointment_model.dart';
import 'payment_model.dart';

/// Receipt model for payment receipts
class Receipt extends Equatable {
  final String id;
  final String receiptNumber;
  final AppointmentModel appointment;
  final PaymentModel payment;
  final String customerName;
  final String customerEmail;
  final String? customerPhone;
  final List<ReceiptItem> items;
  final double subtotal;
  final double tax;
  final double total;
  final String? notes;
  final DateTime issuedAt;

  const Receipt({
    required this.id,
    required this.receiptNumber,
    required this.appointment,
    required this.payment,
    required this.customerName,
    required this.customerEmail,
    this.customerPhone,
    required this.items,
    required this.subtotal,
    required this.tax,
    required this.total,
    this.notes,
    required this.issuedAt,
  });

  String get formattedSubtotal => '\$${subtotal.toStringAsFixed(2)}';
  String get formattedTax => '\$${tax.toStringAsFixed(2)}';
  String get formattedTotal => '\$${total.toStringAsFixed(2)}';

  /// Create Receipt from JSON
  factory Receipt.fromJson(Map<String, dynamic> json) {
    return Receipt(
      id: json['id'] as String,
      receiptNumber: json['receipt_number'] as String,
      appointment: AppointmentModel.fromJson(
        json['appointment'] as Map<String, dynamic>,
      ),
      payment: PaymentModel.fromJson(
        json['payment'] as Map<String, dynamic>,
      ),
      customerName: json['customer_name'] as String,
      customerEmail: json['customer_email'] as String,
      customerPhone: json['customer_phone'] as String?,
      items: (json['items'] as List<dynamic>)
          .map((item) => ReceiptItem.fromJson(item as Map<String, dynamic>))
          .toList(),
      subtotal: (json['subtotal'] as num).toDouble(),
      tax: (json['tax'] as num).toDouble(),
      total: (json['total'] as num).toDouble(),
      notes: json['notes'] as String?,
      issuedAt: DateTime.parse(json['issued_at'] as String),
    );
  }

  /// Convert Receipt to JSON
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'receipt_number': receiptNumber,
      'appointment': appointment.toJson(),
      'payment': payment.toJson(),
      'customer_name': customerName,
      'customer_email': customerEmail,
      'customer_phone': customerPhone,
      'items': items.map((item) => item.toJson()).toList(),
      'subtotal': subtotal,
      'tax': tax,
      'total': total,
      'notes': notes,
      'issued_at': issuedAt.toIso8601String(),
    };
  }

  @override
  List<Object?> get props => [
        id,
        receiptNumber,
        appointment,
        payment,
        customerName,
        customerEmail,
        customerPhone,
        items,
        subtotal,
        tax,
        total,
        notes,
        issuedAt,
      ];
}

/// Receipt item model
class ReceiptItem extends Equatable {
  final String name;
  final String description;
  final int quantity;
  final double unitPrice;
  final double total;

  const ReceiptItem({
    required this.name,
    required this.description,
    required this.quantity,
    required this.unitPrice,
    required this.total,
  });

  String get formattedUnitPrice => '\$${unitPrice.toStringAsFixed(2)}';
  String get formattedTotal => '\$${total.toStringAsFixed(2)}';

  /// Create ReceiptItem from JSON
  factory ReceiptItem.fromJson(Map<String, dynamic> json) {
    return ReceiptItem(
      name: json['name'] as String,
      description: json['description'] as String,
      quantity: json['quantity'] as int,
      unitPrice: (json['unit_price'] as num).toDouble(),
      total: (json['total'] as num).toDouble(),
    );
  }

  /// Convert ReceiptItem to JSON
  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'description': description,
      'quantity': quantity,
      'unit_price': unitPrice,
      'total': total,
    };
  }

  @override
  List<Object?> get props => [name, description, quantity, unitPrice, total];
}
