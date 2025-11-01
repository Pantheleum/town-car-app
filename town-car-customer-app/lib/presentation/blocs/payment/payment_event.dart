import 'package:equatable/equatable.dart';

abstract class PaymentEvent extends Equatable {
  const PaymentEvent();

  @override
  List<Object?> get props => [];
}

class CreatePaymentIntent extends PaymentEvent {
  final String appointmentId;

  const CreatePaymentIntent(this.appointmentId);

  @override
  List<Object?> get props => [appointmentId];
}

class ConfirmPayment extends PaymentEvent {
  final String paymentIntentId;
  final String? paymentMethodId;

  const ConfirmPayment({
    required this.paymentIntentId,
    this.paymentMethodId,
  });

  @override
  List<Object?> get props => [paymentIntentId, paymentMethodId];
}

class LoadMyPayments extends PaymentEvent {
  final int page;

  const LoadMyPayments({this.page = 1});

  @override
  List<Object?> get props => [page];
}

class LoadPaymentById extends PaymentEvent {
  final String id;

  const LoadPaymentById(this.id);

  @override
  List<Object?> get props => [id];
}

class LoadReceipt extends PaymentEvent {
  final String paymentId;

  const LoadReceipt(this.paymentId);

  @override
  List<Object?> get props => [paymentId];
}

class DownloadReceipt extends PaymentEvent {
  final String paymentId;

  const DownloadReceipt(this.paymentId);

  @override
  List<Object?> get props => [paymentId];
}

class RequestRefund extends PaymentEvent {
  final String paymentId;
  final String reason;

  const RequestRefund({
    required this.paymentId,
    required this.reason,
  });

  @override
  List<Object?> get props => [paymentId, reason];
}

class ResetPaymentState extends PaymentEvent {
  const ResetPaymentState();
}
