import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../data/repositories/payment_repository.dart';
import '../../../core/errors/error_handler.dart';
import 'payment_event.dart';
import 'payment_state.dart';

class PaymentBloc extends Bloc<PaymentEvent, PaymentState> {
  final PaymentRepository _repository;

  PaymentBloc({required PaymentRepository repository})
      : _repository = repository,
        super(const PaymentInitial()) {
    on<CreatePaymentIntent>(_onCreatePaymentIntent);
    on<ConfirmPayment>(_onConfirmPayment);
    on<LoadMyPayments>(_onLoadMyPayments);
    on<LoadPaymentById>(_onLoadPaymentById);
    on<LoadReceipt>(_onLoadReceipt);
    on<DownloadReceipt>(_onDownloadReceipt);
    on<RequestRefund>(_onRequestRefund);
    on<ResetPaymentState>(_onResetPaymentState);
  }

  Future<void> _onCreatePaymentIntent(
    CreatePaymentIntent event,
    Emitter<PaymentState> emit,
  ) async {
    emit(const PaymentLoading());
    try {
      final paymentIntent = await _repository.createPaymentIntent(
        event.appointmentId,
      );
      emit(PaymentIntentCreated(paymentIntent));
    } catch (e) {
      emit(PaymentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onConfirmPayment(
    ConfirmPayment event,
    Emitter<PaymentState> emit,
  ) async {
    emit(const PaymentProcessing());
    try {
      final payment = await _repository.confirmPayment(
        paymentIntentId: event.paymentIntentId,
        paymentMethodId: event.paymentMethodId,
      );
      emit(PaymentSuccess(payment));
    } catch (e) {
      emit(PaymentFailed(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onLoadMyPayments(
    LoadMyPayments event,
    Emitter<PaymentState> emit,
  ) async {
    emit(const PaymentLoading());
    try {
      final payments = await _repository.getMyPayments(page: event.page);
      emit(PaymentsLoaded(
        payments: payments,
        hasMore: payments.length >= 20,
        currentPage: event.page,
      ));
    } catch (e) {
      emit(PaymentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onLoadPaymentById(
    LoadPaymentById event,
    Emitter<PaymentState> emit,
  ) async {
    emit(const PaymentLoading());
    try {
      final payment = await _repository.getPaymentById(event.id);
      emit(PaymentDetailsLoaded(payment));
    } catch (e) {
      emit(PaymentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onLoadReceipt(
    LoadReceipt event,
    Emitter<PaymentState> emit,
  ) async {
    emit(const PaymentLoading());
    try {
      final receipt = await _repository.getReceipt(event.paymentId);
      emit(ReceiptLoaded(receipt));
    } catch (e) {
      emit(PaymentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onDownloadReceipt(
    DownloadReceipt event,
    Emitter<PaymentState> emit,
  ) async {
    emit(const PaymentLoading());
    try {
      final downloadUrl = await _repository.downloadReceipt(event.paymentId);
      emit(ReceiptDownloaded(downloadUrl));
    } catch (e) {
      emit(PaymentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onRequestRefund(
    RequestRefund event,
    Emitter<PaymentState> emit,
  ) async {
    emit(const PaymentLoading());
    try {
      final payment = await _repository.requestRefund(
        paymentId: event.paymentId,
        reason: event.reason,
      );
      emit(RefundRequested(payment));
    } catch (e) {
      emit(PaymentError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onResetPaymentState(
    ResetPaymentState event,
    Emitter<PaymentState> emit,
  ) async {
    emit(const PaymentInitial());
  }
}
