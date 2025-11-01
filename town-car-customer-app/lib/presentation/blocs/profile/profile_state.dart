import 'package:equatable/equatable.dart';
import '../../../data/models/user_model.dart';

abstract class ProfileState extends Equatable {
  const ProfileState();

  @override
  List<Object?> get props => [];
}

class ProfileInitial extends ProfileState {
  const ProfileInitial();
}

class ProfileLoading extends ProfileState {
  const ProfileLoading();
}

class ProfileLoaded extends ProfileState {
  final UserModel user;

  const ProfileLoaded(this.user);

  @override
  List<Object?> get props => [user];
}

class ProfileUpdated extends ProfileState {
  final UserModel user;

  const ProfileUpdated(this.user);

  @override
  List<Object?> get props => [user];
}

class ProfileImageUploaded extends ProfileState {
  final String imageUrl;

  const ProfileImageUploaded(this.imageUrl);

  @override
  List<Object?> get props => [imageUrl];
}

class ProfileImageDeleted extends ProfileState {
  const ProfileImageDeleted();
}

class PasswordChanged extends ProfileState {
  const PasswordChanged();
}

class EmailUpdated extends ProfileState {
  final UserModel user;

  const EmailUpdated(this.user);

  @override
  List<Object?> get props => [user];
}

class PhoneNumberUpdated extends ProfileState {
  final UserModel user;

  const PhoneNumberUpdated(this.user);

  @override
  List<Object?> get props => [user];
}

class AccountStatsLoaded extends ProfileState {
  final Map<String, dynamic> stats;

  const AccountStatsLoaded(this.stats);

  @override
  List<Object?> get props => [stats];
}

class ProfileError extends ProfileState {
  final String message;

  const ProfileError(this.message);

  @override
  List<Object?> get props => [message];
}

class ProfileActionInProgress extends ProfileState {
  final String action;

  const ProfileActionInProgress(this.action);

  @override
  List<Object?> get props => [action];
}
