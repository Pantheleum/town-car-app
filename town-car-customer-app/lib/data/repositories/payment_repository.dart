import '../../services/api_service.dart';
import '../models/payment_model.dart';
import '../models/payment_intent.dart';
import '../models/receipt.dart';

/// Payment repository for managing payment-related API calls
class PaymentRepository {
  final ApiService _apiService;

  PaymentRepository(this._apiService);

  /// Create payment intent for Stripe
  Future<PaymentIntent> createPaymentIntent(String appointmentId) async {
    try {
      final response = await _apiService.post(
        '/payments/create-intent',
        data: {'appointment_id': appointmentId},
      );

      return PaymentIntent.fromJson(
        response.data['data']['payment_intent'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Confirm payment after Stripe processing
  Future<PaymentModel> confirmPayment({
    required String paymentIntentId,
    String? paymentMethodId,
  }) async {
    try {
      final data = <String, dynamic>{
        'payment_intent_id': paymentIntentId,
      };

      if (paymentMethodId != null) {
        data['payment_method_id'] = paymentMethodId;
      }

      final response = await _apiService.post(
        '/payments/confirm',
        data: data,
      );

      return PaymentModel.fromJson(
        response.data['data']['payment'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Get all payments for the current user
  Future<List<PaymentModel>> getMyPayments({
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final response = await _apiService.get(
        '/payments/my-payments',
        queryParameters: {
          'page': page.toString(),
          'limit': limit.toString(),
        },
      );

      final List<dynamic> payments =
          response.data['data']['payments'] as List<dynamic>;
      return payments
          .map((json) => PaymentModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  /// Get payment by ID
  Future<PaymentModel> getPaymentById(String id) async {
    try {
      final response = await _apiService.get('/payments/$id');
      return PaymentModel.fromJson(
        response.data['data']['payment'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Get receipt for a payment
  Future<Receipt> getReceipt(String paymentId) async {
    try {
      final response = await _apiService.get('/payments/$paymentId/receipt');
      return Receipt.fromJson(
        response.data['data']['receipt'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Process cash payment (for in-person payments)
  Future<PaymentModel> processCashPayment(String appointmentId) async {
    try {
      final response = await _apiService.post(
        '/payments/cash',
        data: {
          'appointment_id': appointmentId,
          'method': 'cash',
        },
      );

      return PaymentModel.fromJson(
        response.data['data']['payment'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }

  /// Download receipt as PDF
  Future<String> downloadReceipt(String paymentId) async {
    try {
      final response = await _apiService.get(
        '/payments/$paymentId/receipt/download',
      );
      return response.data['data']['download_url'] as String;
    } catch (e) {
      rethrow;
    }
  }

  /// Get payment statistics
  Future<Map<String, dynamic>> getPaymentStats() async {
    try {
      final response = await _apiService.get('/payments/stats');
      return response.data['data'] as Map<String, dynamic>;
    } catch (e) {
      rethrow;
    }
  }

  /// Request refund
  Future<PaymentModel> requestRefund({
    required String paymentId,
    required String reason,
  }) async {
    try {
      final response = await _apiService.post(
        '/payments/$paymentId/refund',
        data: {'reason': reason},
      );

      return PaymentModel.fromJson(
        response.data['data']['payment'] as Map<String, dynamic>,
      );
    } catch (e) {
      rethrow;
    }
  }
}
