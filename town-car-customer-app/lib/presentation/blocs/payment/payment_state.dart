import 'package:equatable/equatable.dart';
import '../../../data/models/payment_model.dart';
import '../../../data/models/payment_intent.dart';
import '../../../data/models/receipt.dart';

abstract class PaymentState extends Equatable {
  const PaymentState();

  @override
  List<Object?> get props => [];
}

class PaymentInitial extends PaymentState {
  const PaymentInitial();
}

class PaymentLoading extends PaymentState {
  const PaymentLoading();
}

class PaymentIntentCreated extends PaymentState {
  final PaymentIntent paymentIntent;

  const PaymentIntentCreated(this.paymentIntent);

  @override
  List<Object?> get props => [paymentIntent];
}

class PaymentProcessing extends PaymentState {
  const PaymentProcessing();
}

class PaymentSuccess extends PaymentState {
  final PaymentModel payment;

  const PaymentSuccess(this.payment);

  @override
  List<Object?> get props => [payment];
}

class PaymentFailed extends PaymentState {
  final String message;

  const PaymentFailed(this.message);

  @override
  List<Object?> get props => [message];
}

class PaymentsLoaded extends PaymentState {
  final List<PaymentModel> payments;
  final bool hasMore;
  final int currentPage;

  const PaymentsLoaded({
    required this.payments,
    this.hasMore = false,
    this.currentPage = 1,
  });

  @override
  List<Object?> get props => [payments, hasMore, currentPage];
}

class PaymentDetailsLoaded extends PaymentState {
  final PaymentModel payment;

  const PaymentDetailsLoaded(this.payment);

  @override
  List<Object?> get props => [payment];
}

class ReceiptLoaded extends PaymentState {
  final Receipt receipt;

  const ReceiptLoaded(this.receipt);

  @override
  List<Object?> get props => [receipt];
}

class ReceiptDownloaded extends PaymentState {
  final String downloadUrl;

  const ReceiptDownloaded(this.downloadUrl);

  @override
  List<Object?> get props => [downloadUrl];
}

class RefundRequested extends PaymentState {
  final PaymentModel payment;

  const RefundRequested(this.payment);

  @override
  List<Object?> get props => [payment];
}

class PaymentError extends PaymentState {
  final String message;

  const PaymentError(this.message);

  @override
  List<Object?> get props => [message];
}
