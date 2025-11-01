import 'package:equatable/equatable.dart';
import '../../../data/models/user_model.dart';

/// Base state for Staff BLoC
abstract class StaffState extends Equatable {
  const StaffState();

  @override
  List<Object?> get props => [];
}

/// Initial state
class StaffInitial extends StaffState {
  const StaffInitial();
}

/// Loading state
class StaffLoading extends StaffState {
  const StaffLoading();
}

/// Staff loaded successfully
class StaffLoaded extends StaffState {
  final List<UserModel> staff;
  final String? currentSearch;
  final int currentPage;
  final bool hasMore;

  const StaffLoaded({
    required this.staff,
    this.currentSearch,
    this.currentPage = 1,
    this.hasMore = false,
  });

  @override
  List<Object?> get props => [staff, currentSearch, currentPage, hasMore];
}

/// Staff details loaded
class StaffDetailsLoaded extends StaffState {
  final UserModel staff;

  const StaffDetailsLoaded(this.staff);

  @override
  List<Object?> get props => [staff];
}

/// Staff operation success
class StaffOperationSuccess extends StaffState {
  final String message;

  const StaffOperationSuccess(this.message);

  @override
  List<Object?> get props => [message];
}

/// Error state
class StaffError extends StaffState {
  final String message;

  const StaffError(this.message);

  @override
  List<Object?> get props => [message];
}
