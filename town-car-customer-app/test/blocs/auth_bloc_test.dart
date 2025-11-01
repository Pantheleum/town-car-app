import 'package:flutter_test/flutter_test.dart';
import 'package:bloc_test/bloc_test.dart';
import 'package:mockito/mockito.dart';
import 'package:mockito/annotations.dart';
import 'package:town_car_customer_app/presentation/blocs/auth/auth_bloc.dart';
import 'package:town_car_customer_app/presentation/blocs/auth/auth_event.dart';
import 'package:town_car_customer_app/presentation/blocs/auth/auth_state.dart';
import 'package:town_car_customer_app/data/repositories/auth_repository.dart';
import 'package:town_car_customer_app/data/models/user_model.dart';

@GenerateMocks([AuthRepository])
void main() {
  late AuthBloc authBloc;
  late MockAuthRepository mockAuthRepository;

  setUp(() {
    mockAuthRepository = MockAuthRepository();
    authBloc = AuthBloc(authRepository: mockAuthRepository);
  });

  tearDown(() {
    authBloc.close();
  });

  group('AuthBloc Tests', () {
    final testUser = UserModel(
      id: '1',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      phone: '+1234567890',
      role: 'customer',
    );

    test('initial state is AuthInitial', () {
      expect(authBloc.state, AuthInitial());
    });

    blocTest<AuthBloc, AuthState>(
      'emits [AuthLoading, AuthSuccess] when login is successful',
      build: () {
        when(mockAuthRepository.login(any, any))
            .thenAnswer((_) async => testUser);
        return authBloc;
      },
      act: (bloc) => bloc.add(
        LoginRequested(
          email: 'test@example.com',
          password: 'Test123!@#',
        ),
      ),
      expect: () => [
        AuthLoading(),
        AuthSuccess(user: testUser),
      ],
      verify: (_) {
        verify(mockAuthRepository.login('test@example.com', 'Test123!@#'))
            .called(1);
      },
    );

    blocTest<AuthBloc, AuthState>(
      'emits [AuthLoading, AuthError] when login fails',
      build: () {
        when(mockAuthRepository.login(any, any))
            .thenThrow(Exception('Invalid credentials'));
        return authBloc;
      },
      act: (bloc) => bloc.add(
        LoginRequested(
          email: 'test@example.com',
          password: 'wrongpassword',
        ),
      ),
      expect: () => [
        AuthLoading(),
        isA<AuthError>(),
      ],
    );

    blocTest<AuthBloc, AuthState>(
      'emits [AuthLoading, AuthSuccess] when registration is successful',
      build: () {
        when(mockAuthRepository.register(any))
            .thenAnswer((_) async => testUser);
        return authBloc;
      },
      act: (bloc) => bloc.add(
        RegisterRequested(
          email: 'test@example.com',
          password: 'Test123!@#',
          firstName: 'John',
          lastName: 'Doe',
          phone: '+1234567890',
        ),
      ),
      expect: () => [
        AuthLoading(),
        AuthSuccess(user: testUser),
      ],
    );

    blocTest<AuthBloc, AuthState>(
      'emits [AuthLoading, AuthError] when registration fails',
      build: () {
        when(mockAuthRepository.register(any))
            .thenThrow(Exception('Email already exists'));
        return authBloc;
      },
      act: (bloc) => bloc.add(
        RegisterRequested(
          email: 'existing@example.com',
          password: 'Test123!@#',
          firstName: 'John',
          lastName: 'Doe',
          phone: '+1234567890',
        ),
      ),
      expect: () => [
        AuthLoading(),
        isA<AuthError>(),
      ],
    );

    blocTest<AuthBloc, AuthState>(
      'emits [AuthInitial] when logout is triggered',
      build: () {
        when(mockAuthRepository.logout()).thenAnswer((_) async => null);
        return authBloc;
      },
      seed: () => AuthSuccess(user: testUser),
      act: (bloc) => bloc.add(LogoutRequested()),
      expect: () => [
        AuthLoading(),
        AuthInitial(),
      ],
      verify: (_) {
        verify(mockAuthRepository.logout()).called(1);
      },
    );

    blocTest<AuthBloc, AuthState>(
      'emits [AuthSuccess] when token refresh is successful',
      build: () {
        when(mockAuthRepository.refreshToken())
            .thenAnswer((_) async => testUser);
        return authBloc;
      },
      act: (bloc) => bloc.add(TokenRefreshRequested()),
      expect: () => [
        AuthLoading(),
        AuthSuccess(user: testUser),
      ],
    );

    blocTest<AuthBloc, AuthState>(
      'emits [AuthInitial] when token refresh fails',
      build: () {
        when(mockAuthRepository.refreshToken())
            .thenThrow(Exception('Token expired'));
        return authBloc;
      },
      act: (bloc) => bloc.add(TokenRefreshRequested()),
      expect: () => [
        AuthLoading(),
        AuthInitial(),
      ],
    );

    blocTest<AuthBloc, AuthState>(
      'checks authentication status on startup',
      build: () {
        when(mockAuthRepository.getCurrentUser())
            .thenAnswer((_) async => testUser);
        return authBloc;
      },
      act: (bloc) => bloc.add(CheckAuthStatus()),
      expect: () => [
        AuthLoading(),
        AuthSuccess(user: testUser),
      ],
    );

    blocTest<AuthBloc, AuthState>(
      'remains in AuthInitial when no user is logged in',
      build: () {
        when(mockAuthRepository.getCurrentUser())
            .thenAnswer((_) async => null);
        return authBloc;
      },
      act: (bloc) => bloc.add(CheckAuthStatus()),
      expect: () => [
        AuthLoading(),
        AuthInitial(),
      ],
    );
  });

  group('Password Reset Tests', () {
    blocTest<AuthBloc, AuthState>(
      'emits [AuthLoading, AuthPasswordResetSent] when password reset is requested',
      build: () {
        when(mockAuthRepository.requestPasswordReset(any))
            .thenAnswer((_) async => null);
        return authBloc;
      },
      act: (bloc) => bloc.add(
        PasswordResetRequested(email: 'test@example.com'),
      ),
      expect: () => [
        AuthLoading(),
        AuthPasswordResetSent(),
      ],
    );

    blocTest<AuthBloc, AuthState>(
      'emits [AuthLoading, AuthError] when password reset fails',
      build: () {
        when(mockAuthRepository.requestPasswordReset(any))
            .thenThrow(Exception('User not found'));
        return authBloc;
      },
      act: (bloc) => bloc.add(
        PasswordResetRequested(email: 'nonexistent@example.com'),
      ),
      expect: () => [
        AuthLoading(),
        isA<AuthError>(),
      ],
    );
  });

  group('Auth Validation Tests', () {
    blocTest<AuthBloc, AuthState>(
      'emits error for invalid email format',
      build: () => authBloc,
      act: (bloc) => bloc.add(
        LoginRequested(
          email: 'invalid-email',
          password: 'Test123!@#',
        ),
      ),
      expect: () => [
        AuthLoading(),
        isA<AuthError>(),
      ],
    );

    blocTest<AuthBloc, AuthState>(
      'emits error for weak password',
      build: () => authBloc,
      act: (bloc) => bloc.add(
        RegisterRequested(
          email: 'test@example.com',
          password: '123',
          firstName: 'John',
          lastName: 'Doe',
          phone: '+1234567890',
        ),
      ),
      expect: () => [
        AuthLoading(),
        isA<AuthError>(),
      ],
    );
  });
}
