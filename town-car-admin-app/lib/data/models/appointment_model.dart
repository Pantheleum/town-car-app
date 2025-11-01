import 'package:equatable/equatable.dart';
import 'service_model.dart';
import 'vehicle_model.dart';

/// Appointment model
class AppointmentModel extends Equatable {
  final String id;
  final String userId;
  final String serviceId;
  final String vehicleId;
  final DateTime scheduledDateTime;
  final String status;
  final String? notes;
  final double totalAmount;
  final String? paymentStatus;
  final ServiceModel? service;
  final VehicleModel? vehicle;
  final String? assignedTechnicianId;
  final String? assignedTechnicianName;
  final DateTime? completedAt;
  final DateTime createdAt;
  final DateTime? updatedAt;

  const AppointmentModel({
    required this.id,
    required this.userId,
    required this.serviceId,
    required this.vehicleId,
    required this.scheduledDateTime,
    required this.status,
    this.notes,
    required this.totalAmount,
    this.paymentStatus,
    this.service,
    this.vehicle,
    this.assignedTechnicianId,
    this.assignedTechnicianName,
    this.completedAt,
    required this.createdAt,
    this.updatedAt,
  });

  String get formattedAmount => '\$${totalAmount.toStringAsFixed(2)}';

  bool get isPending => status == 'pending';
  bool get isConfirmed => status == 'confirmed';
  bool get isInProgress => status == 'in_progress';
  bool get isCompleted => status == 'completed';
  bool get isCancelled => status == 'cancelled';

  bool get isPaymentPending => paymentStatus == 'pending';
  bool get isPaymentCompleted => paymentStatus == 'completed';

  /// Create AppointmentModel from JSON
  factory AppointmentModel.fromJson(Map<String, dynamic> json) {
    return AppointmentModel(
      id: json['id'] as String,
      userId: json['user_id'] as String,
      serviceId: json['service_id'] as String,
      vehicleId: json['vehicle_id'] as String,
      scheduledDateTime:
          DateTime.parse(json['scheduled_date_time'] as String),
      status: json['status'] as String,
      notes: json['notes'] as String?,
      totalAmount: (json['total_amount'] as num).toDouble(),
      paymentStatus: json['payment_status'] as String?,
      service: json['service'] != null
          ? ServiceModel.fromJson(json['service'] as Map<String, dynamic>)
          : null,
      vehicle: json['vehicle'] != null
          ? VehicleModel.fromJson(json['vehicle'] as Map<String, dynamic>)
          : null,
      assignedTechnicianId: json['assigned_technician_id'] as String?,
      assignedTechnicianName: json['assigned_technician_name'] as String?,
      completedAt: json['completed_at'] != null
          ? DateTime.parse(json['completed_at'] as String)
          : null,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'] as String)
          : null,
    );
  }

  /// Convert AppointmentModel to JSON
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'service_id': serviceId,
      'vehicle_id': vehicleId,
      'scheduled_date_time': scheduledDateTime.toIso8601String(),
      'status': status,
      'notes': notes,
      'total_amount': totalAmount,
      'payment_status': paymentStatus,
      'service': service?.toJson(),
      'vehicle': vehicle?.toJson(),
      'assigned_technician_id': assignedTechnicianId,
      'assigned_technician_name': assignedTechnicianName,
      'completed_at': completedAt?.toIso8601String(),
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt?.toIso8601String(),
    };
  }

  /// Copy with method
  AppointmentModel copyWith({
    String? id,
    String? userId,
    String? serviceId,
    String? vehicleId,
    DateTime? scheduledDateTime,
    String? status,
    String? notes,
    double? totalAmount,
    String? paymentStatus,
    ServiceModel? service,
    VehicleModel? vehicle,
    String? assignedTechnicianId,
    String? assignedTechnicianName,
    DateTime? completedAt,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return AppointmentModel(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      serviceId: serviceId ?? this.serviceId,
      vehicleId: vehicleId ?? this.vehicleId,
      scheduledDateTime: scheduledDateTime ?? this.scheduledDateTime,
      status: status ?? this.status,
      notes: notes ?? this.notes,
      totalAmount: totalAmount ?? this.totalAmount,
      paymentStatus: paymentStatus ?? this.paymentStatus,
      service: service ?? this.service,
      vehicle: vehicle ?? this.vehicle,
      assignedTechnicianId: assignedTechnicianId ?? this.assignedTechnicianId,
      assignedTechnicianName:
          assignedTechnicianName ?? this.assignedTechnicianName,
      completedAt: completedAt ?? this.completedAt,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  List<Object?> get props => [
        id,
        userId,
        serviceId,
        vehicleId,
        scheduledDateTime,
        status,
        notes,
        totalAmount,
        paymentStatus,
        service,
        vehicle,
        assignedTechnicianId,
        assignedTechnicianName,
        completedAt,
        createdAt,
        updatedAt,
      ];
}
