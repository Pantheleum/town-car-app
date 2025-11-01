import 'package:equatable/equatable.dart';

/// Staff model
class StaffModel extends Equatable {
  final String id;
  final String name;
  final String email;
  final String? phone;
  final String role;
  final String? specialization;
  final String? avatarUrl;
  final bool isActive;
  final double? hourlyRate;
  final String? notes;
  final DateTime createdAt;
  final DateTime? updatedAt;

  const StaffModel({
    required this.id,
    required this.name,
    required this.email,
    this.phone,
    required this.role,
    this.specialization,
    this.avatarUrl,
    required this.isActive,
    this.hourlyRate,
    this.notes,
    required this.createdAt,
    this.updatedAt,
  });

  bool get isTechnician => role == 'technician';
  bool get isMechanic => role == 'mechanic';
  bool get isManager => role == 'manager';
  bool get isAdmin => role == 'admin';

  String get formattedHourlyRate =>
      hourlyRate != null ? '\$${hourlyRate!.toStringAsFixed(2)}/hr' : 'N/A';

  /// Create StaffModel from JSON
  factory StaffModel.fromJson(Map<String, dynamic> json) {
    return StaffModel(
      id: json['id'] as String,
      name: json['name'] as String,
      email: json['email'] as String,
      phone: json['phone'] as String?,
      role: json['role'] as String,
      specialization: json['specialization'] as String?,
      avatarUrl: json['avatar_url'] as String?,
      isActive: json['is_active'] as bool? ?? true,
      hourlyRate: json['hourly_rate'] != null
          ? (json['hourly_rate'] as num).toDouble()
          : null,
      notes: json['notes'] as String?,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'] as String)
          : null,
    );
  }

  /// Convert StaffModel to JSON
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'email': email,
      'phone': phone,
      'role': role,
      'specialization': specialization,
      'avatar_url': avatarUrl,
      'is_active': isActive,
      'hourly_rate': hourlyRate,
      'notes': notes,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt?.toIso8601String(),
    };
  }

  /// Copy with method
  StaffModel copyWith({
    String? id,
    String? name,
    String? email,
    String? phone,
    String? role,
    String? specialization,
    String? avatarUrl,
    bool? isActive,
    double? hourlyRate,
    String? notes,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return StaffModel(
      id: id ?? this.id,
      name: name ?? this.name,
      email: email ?? this.email,
      phone: phone ?? this.phone,
      role: role ?? this.role,
      specialization: specialization ?? this.specialization,
      avatarUrl: avatarUrl ?? this.avatarUrl,
      isActive: isActive ?? this.isActive,
      hourlyRate: hourlyRate ?? this.hourlyRate,
      notes: notes ?? this.notes,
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
        role,
        specialization,
        avatarUrl,
        isActive,
        hourlyRate,
        notes,
        createdAt,
        updatedAt,
      ];
}
