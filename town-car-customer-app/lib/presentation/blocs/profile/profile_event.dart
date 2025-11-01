import 'package:equatable/equatable.dart';

abstract class ProfileEvent extends Equatable {
  const ProfileEvent();

  @override
  List<Object?> get props => [];
}

class LoadProfile extends ProfileEvent {
  const LoadProfile();
}

class UpdateProfile extends ProfileEvent {
  final Map<String, dynamic> data;

  const UpdateProfile(this.data);

  @override
  List<Object?> get props => [data];
}

class UploadProfileImage extends ProfileEvent {
  final String imagePath;

  const UploadProfileImage(this.imagePath);

  @override
  List<Object?> get props => [imagePath];
}

class DeleteProfileImage extends ProfileEvent {
  const DeleteProfileImage();
}

class ChangePassword extends ProfileEvent {
  final String currentPassword;
  final String newPassword;

  const ChangePassword({
    required this.currentPassword,
    required this.newPassword,
  });

  @override
  List<Object?> get props => [currentPassword, newPassword];
}

class UpdateEmail extends ProfileEvent {
  final String email;
  final String password;

  const UpdateEmail({
    required this.email,
    required this.password,
  });

  @override
  List<Object?> get props => [email, password];
}

class UpdatePhoneNumber extends ProfileEvent {
  final String phoneNumber;

  const UpdatePhoneNumber(this.phoneNumber);

  @override
  List<Object?> get props => [phoneNumber];
}

class LoadAccountStats extends ProfileEvent {
  const LoadAccountStats();
}

class ResetProfileState extends ProfileEvent {
  const ResetProfileState();
}
