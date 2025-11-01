import 'package:equatable/equatable.dart';

/// Base event for Staff BLoC
abstract class StaffEvent extends Equatable {
  const StaffEvent();

  @override
  List<Object?> get props => [];
}

/// Load all staff
class StaffLoadRequested extends StaffEvent {
  final String? search;
  final int page;

  const StaffLoadRequested({
    this.search,
    this.page = 1,
  });

  @override
  List<Object?> get props => [search, page];
}

/// Load staff member by ID
class StaffLoadByIdRequested extends StaffEvent {
  final String staffId;

  const StaffLoadByIdRequested(this.staffId);

  @override
  List<Object?> get props => [staffId];
}

/// Update staff status
class StaffStatusUpdateRequested extends StaffEvent {
  final String staffId;
  final String status;
  final String? reason;

  const StaffStatusUpdateRequested({
    required this.staffId,
    required this.status,
    this.reason,
  });

  @override
  List<Object?> get props => [staffId, status, reason];
}

/// Refresh staff list
class StaffRefreshRequested extends StaffEvent {
  const StaffRefreshRequested();
}
