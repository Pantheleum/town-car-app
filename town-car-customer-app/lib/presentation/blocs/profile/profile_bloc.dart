import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../data/repositories/profile_repository.dart';
import '../../../core/errors/error_handler.dart';
import 'profile_event.dart';
import 'profile_state.dart';

class ProfileBloc extends Bloc<ProfileEvent, ProfileState> {
  final ProfileRepository _repository;

  ProfileBloc({required ProfileRepository repository})
      : _repository = repository,
        super(const ProfileInitial()) {
    on<LoadProfile>(_onLoadProfile);
    on<UpdateProfile>(_onUpdateProfile);
    on<UploadProfileImage>(_onUploadProfileImage);
    on<DeleteProfileImage>(_onDeleteProfileImage);
    on<ChangePassword>(_onChangePassword);
    on<UpdateEmail>(_onUpdateEmail);
    on<UpdatePhoneNumber>(_onUpdatePhoneNumber);
    on<LoadAccountStats>(_onLoadAccountStats);
    on<ResetProfileState>(_onResetProfileState);
  }

  Future<void> _onLoadProfile(
    LoadProfile event,
    Emitter<ProfileState> emit,
  ) async {
    emit(const ProfileLoading());
    try {
      final user = await _repository.getMyProfile();
      emit(ProfileLoaded(user));
    } catch (e) {
      emit(ProfileError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onUpdateProfile(
    UpdateProfile event,
    Emitter<ProfileState> emit,
  ) async {
    emit(const ProfileActionInProgress('Updating profile...'));
    try {
      final user = await _repository.updateProfile(event.data);
      emit(ProfileUpdated(user));
    } catch (e) {
      emit(ProfileError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onUploadProfileImage(
    UploadProfileImage event,
    Emitter<ProfileState> emit,
  ) async {
    emit(const ProfileActionInProgress('Uploading image...'));
    try {
      final imageUrl = await _repository.uploadProfileImage(event.imagePath);
      emit(ProfileImageUploaded(imageUrl));
    } catch (e) {
      emit(ProfileError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onDeleteProfileImage(
    DeleteProfileImage event,
    Emitter<ProfileState> emit,
  ) async {
    emit(const ProfileActionInProgress('Deleting image...'));
    try {
      await _repository.deleteProfileImage();
      emit(const ProfileImageDeleted());
    } catch (e) {
      emit(ProfileError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onChangePassword(
    ChangePassword event,
    Emitter<ProfileState> emit,
  ) async {
    emit(const ProfileActionInProgress('Changing password...'));
    try {
      await _repository.changePassword(
        currentPassword: event.currentPassword,
        newPassword: event.newPassword,
      );
      emit(const PasswordChanged());
    } catch (e) {
      emit(ProfileError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onUpdateEmail(
    UpdateEmail event,
    Emitter<ProfileState> emit,
  ) async {
    emit(const ProfileActionInProgress('Updating email...'));
    try {
      final user = await _repository.updateEmail(
        email: event.email,
        password: event.password,
      );
      emit(EmailUpdated(user));
    } catch (e) {
      emit(ProfileError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onUpdatePhoneNumber(
    UpdatePhoneNumber event,
    Emitter<ProfileState> emit,
  ) async {
    emit(const ProfileActionInProgress('Updating phone number...'));
    try {
      final user = await _repository.updatePhoneNumber(event.phoneNumber);
      emit(PhoneNumberUpdated(user));
    } catch (e) {
      emit(ProfileError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onLoadAccountStats(
    LoadAccountStats event,
    Emitter<ProfileState> emit,
  ) async {
    emit(const ProfileLoading());
    try {
      final stats = await _repository.getAccountStats();
      emit(AccountStatsLoaded(stats));
    } catch (e) {
      emit(ProfileError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onResetProfileState(
    ResetProfileState event,
    Emitter<ProfileState> emit,
  ) async {
    emit(const ProfileInitial());
  }
}
