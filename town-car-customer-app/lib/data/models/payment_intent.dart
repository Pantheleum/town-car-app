import 'package:equatable/equatable.dart';

/// Payment intent model for Stripe payment processing
class PaymentIntent extends Equatable {
  final String id;
  final String clientSecret;
  final double amount;
  final String currency;
  final String status;
  final String? description;
  final Map<String, dynamic>? metadata;

  const PaymentIntent({
    required this.id,
    required this.clientSecret,
    required this.amount,
    required this.currency,
    required this.status,
    this.description,
    this.metadata,
  });

  /// Create PaymentIntent from JSON
  factory PaymentIntent.fromJson(Map<String, dynamic> json) {
    return PaymentIntent(
      id: json['id'] as String,
      clientSecret: json['client_secret'] as String,
      amount: (json['amount'] as num).toDouble(),
      currency: json['currency'] as String? ?? 'usd',
      status: json['status'] as String,
      description: json['description'] as String?,
      metadata: json['metadata'] as Map<String, dynamic>?,
    );
  }

  /// Convert PaymentIntent to JSON
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'client_secret': clientSecret,
      'amount': amount,
      'currency': currency,
      'status': status,
      'description': description,
      'metadata': metadata,
    };
  }

  @override
  List<Object?> get props => [
        id,
        clientSecret,
        amount,
        currency,
        status,
        description,
        metadata,
      ];
}
