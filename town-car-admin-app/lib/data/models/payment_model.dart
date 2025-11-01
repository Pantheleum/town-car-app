import 'package:equatable/equatable.dart';

/// Payment model
class PaymentModel extends Equatable {
  final String id;
  final String appointmentId;
  final String userId;
  final double amount;
  final String status;
  final String method;
  final String? transactionId;
  final String? paymentIntentId;
  final String? receiptUrl;
  final String? failureReason;
  final DateTime? paidAt;
  final DateTime createdAt;
  final DateTime? updatedAt;

  const PaymentModel({
    required this.id,
    required this.appointmentId,
    required this.userId,
    required this.amount,
    required this.status,
    required this.method,
    this.transactionId,
    this.paymentIntentId,
    this.receiptUrl,
    this.failureReason,
    this.paidAt,
    required this.createdAt,
    this.updatedAt,
  });

  String get formattedAmount => '\$${amount.toStringAsFixed(2)}';

  bool get isPending => status == 'pending';
  bool get isProcessing => status == 'processing';
  bool get isCompleted => status == 'completed';
  bool get isFailed => status == 'failed';
  bool get isRefunded => status == 'refunded';

  /// Create PaymentModel from JSON
  factory PaymentModel.fromJson(Map<String, dynamic> json) {
    return PaymentModel(
      id: json['id'] as String,
      appointmentId: json['appointment_id'] as String,
      userId: json['user_id'] as String,
      amount: (json['amount'] as num).toDouble(),
      status: json['status'] as String,
      method: json['method'] as String,
      transactionId: json['transaction_id'] as String?,
      paymentIntentId: json['payment_intent_id'] as String?,
      receiptUrl: json['receipt_url'] as String?,
      failureReason: json['failure_reason'] as String?,
      paidAt: json['paid_at'] != null
          ? DateTime.parse(json['paid_at'] as String)
          : null,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'] as String)
          : null,
    );
  }

  /// Convert PaymentModel to JSON
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'appointment_id': appointmentId,
      'user_id': userId,
      'amount': amount,
      'status': status,
      'method': method,
      'transaction_id': transactionId,
      'payment_intent_id': paymentIntentId,
      'receipt_url': receiptUrl,
      'failure_reason': failureReason,
      'paid_at': paidAt?.toIso8601String(),
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt?.toIso8601String(),
    };
  }

  /// Copy with method
  PaymentModel copyWith({
    String? id,
    String? appointmentId,
    String? userId,
    double? amount,
    String? status,
    String? method,
    String? transactionId,
    String? paymentIntentId,
    String? receiptUrl,
    String? failureReason,
    DateTime? paidAt,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return PaymentModel(
      id: id ?? this.id,
      appointmentId: appointmentId ?? this.appointmentId,
      userId: userId ?? this.userId,
      amount: amount ?? this.amount,
      status: status ?? this.status,
      method: method ?? this.method,
      transactionId: transactionId ?? this.transactionId,
      paymentIntentId: paymentIntentId ?? this.paymentIntentId,
      receiptUrl: receiptUrl ?? this.receiptUrl,
      failureReason: failureReason ?? this.failureReason,
      paidAt: paidAt ?? this.paidAt,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  List<Object?> get props => [
        id,
        appointmentId,
        userId,
        amount,
        status,
        method,
        transactionId,
        paymentIntentId,
        receiptUrl,
        failureReason,
        paidAt,
        createdAt,
        updatedAt,
      ];
}
