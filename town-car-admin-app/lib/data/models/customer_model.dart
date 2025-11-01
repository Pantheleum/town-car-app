import 'package:equatable/equatable.dart';

/// Customer model (extended user model for admin view)
class CustomerModel extends Equatable {
  final String id;
  final String name;
  final String email;
  final String? phone;
  final String? avatarUrl;
  final String status;
  final int totalAppointments;
  final int completedAppointments;
  final double totalSpent;
  final DateTime? lastAppointmentDate;
  final DateTime createdAt;
  final DateTime? updatedAt;

  const CustomerModel({
    required this.id,
    required this.name,
    required this.email,
    this.phone,
    this.avatarUrl,
    required this.status,
    required this.totalAppointments,
    required this.completedAppointments,
    required this.totalSpent,
    this.lastAppointmentDate,
    required this.createdAt,
    this.updatedAt,
  });

  bool get isActive => status == 'active';
  bool get isInactive => status == 'inactive';
  bool get isBlocked => status == 'blocked';

  String get formattedTotalSpent => '\$${totalSpent.toStringAsFixed(2)}';

  /// Create CustomerModel from JSON
  factory CustomerModel.fromJson(Map<String, dynamic> json) {
    return CustomerModel(
      id: json['id'] as String,
      name: json['name'] as String,
      email: json['email'] as String,
      phone: json['phone'] as String?,
      avatarUrl: json['avatar_url'] as String?,
      status: json['status'] as String? ?? 'active',
      totalAppointments: json['total_appointments'] as int? ?? 0,
      completedAppointments: json['completed_appointments'] as int? ?? 0,
      totalSpent: json['total_spent'] != null
          ? (json['total_spent'] as num).toDouble()
          : 0.0,
      lastAppointmentDate: json['last_appointment_date'] != null
          ? DateTime.parse(json['last_appointment_date'] as String)
          : null,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'] as String)
          : null,
    );
  }

  /// Convert CustomerModel to JSON
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'email': email,
      'phone': phone,
      'avatar_url': avatarUrl,
      'status': status,
      'total_appointments': totalAppointments,
      'completed_appointments': completedAppointments,
      'total_spent': totalSpent,
      'last_appointment_date': lastAppointmentDate?.toIso8601String(),
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt?.toIso8601String(),
    };
  }

  /// Copy with method
  CustomerModel copyWith({
    String? id,
    String? name,
    String? email,
    String? phone,
    String? avatarUrl,
    String? status,
    int? totalAppointments,
    int? completedAppointments,
    double? totalSpent,
    DateTime? lastAppointmentDate,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return CustomerModel(
      id: id ?? this.id,
      name: name ?? this.name,
      email: email ?? this.email,
      phone: phone ?? this.phone,
      avatarUrl: avatarUrl ?? this.avatarUrl,
      status: status ?? this.status,
      totalAppointments: totalAppointments ?? this.totalAppointments,
      completedAppointments:
          completedAppointments ?? this.completedAppointments,
      totalSpent: totalSpent ?? this.totalSpent,
      lastAppointmentDate: lastAppointmentDate ?? this.lastAppointmentDate,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  List<Object?> get props => [
        id,
        name,
        email,
        phone,
        avatarUrl,
        status,
        totalAppointments,
        completedAppointments,
        totalSpent,
        lastAppointmentDate,
        createdAt,
        updatedAt,
      ];
}
