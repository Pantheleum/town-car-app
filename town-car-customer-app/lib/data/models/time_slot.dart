import 'package:equatable/equatable.dart';

/// Time slot model for appointment availability
class TimeSlot extends Equatable {
  final String startTime;
  final String endTime;
  final bool isAvailable;
  final String? reason;

  const TimeSlot({
    required this.startTime,
    required this.endTime,
    required this.isAvailable,
    this.reason,
  });

  /// Create TimeSlot from JSON
  factory TimeSlot.fromJson(Map<String, dynamic> json) {
    return TimeSlot(
      startTime: json['start_time'] as String,
      endTime: json['end_time'] as String,
      isAvailable: json['is_available'] as bool? ?? true,
      reason: json['reason'] as String?,
    );
  }

  /// Convert TimeSlot to JSON
  Map<String, dynamic> toJson() {
    return {
      'start_time': startTime,
      'end_time': endTime,
      'is_available': isAvailable,
      'reason': reason,
    };
  }

  /// Copy with method
  TimeSlot copyWith({
    String? startTime,
    String? endTime,
    bool? isAvailable,
    String? reason,
  }) {
    return TimeSlot(
      startTime: startTime ?? this.startTime,
      endTime: endTime ?? this.endTime,
      isAvailable: isAvailable ?? this.isAvailable,
      reason: reason ?? this.reason,
    );
  }

  @override
  List<Object?> get props => [startTime, endTime, isAvailable, reason];
}
