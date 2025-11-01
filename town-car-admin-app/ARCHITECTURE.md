# Architecture Documentation

## Overview

Town Car Customer App follows **Clean Architecture** principles combined with **BLoC** (Business Logic Component) pattern for state management.

## Architecture Layers

### 1. Presentation Layer

**Responsibility**: UI and user interaction

**Components**:
- **Screens**: Page-level widgets organized by feature
- **Widgets**: Reusable UI components
- **BLoCs**: State management and business logic

**Flow**:
```
User Input → BLoC Event → BLoC → BLoC State → UI Update
```

**Example**:
```dart
// User taps login button
context.read<AuthBloc>().add(LoginRequested(email, password));

// BLoC processes and emits state
emit(Authenticated(user: user));

// UI reacts to state change
BlocBuilder<AuthBloc, AuthState>(
  builder: (context, state) {
    if (state is Authenticated) {
      return HomePage();
    }
    return LoginPage();
  },
)
```

### 2. Domain Layer

**Responsibility**: Business logic and entities

**Components**:
- **Entities**: Core business models
- **Use Cases**: Business operations
- **Repository Interfaces**: Contracts for data operations

**Principles**:
- No dependencies on other layers
- Pure business logic
- Framework-independent

### 3. Data Layer

**Responsibility**: Data management and external communication

**Components**:
- **Models**: Data transfer objects (DTOs)
- **Repositories**: Implementation of repository interfaces
- **Data Providers**: API clients, database handlers

**Data Flow**:
```
API/Database → Data Provider → Repository → Domain Layer → Presentation Layer
```

## State Management: BLoC Pattern

### Why BLoC?

- **Separation of Concerns**: UI and business logic are separate
- **Testability**: Easy to test business logic independently
- **Reusability**: BLoCs can be reused across screens
- **Predictable State**: Clear state transitions
- **Reactive**: Responds to events with state changes

### BLoC Structure

```dart
// Event
abstract class AuthEvent {}
class LoginRequested extends AuthEvent {
  final String email;
  final String password;
}

// State
abstract class AuthState {}
class AuthInitial extends AuthState {}
class AuthLoading extends AuthState {}
class Authenticated extends AuthState {
  final User user;
}
class AuthError extends AuthState {
  final String message;
}

// BLoC
class AuthBloc extends Bloc<AuthEvent, AuthState> {
  final AuthService authService;

  AuthBloc(this.authService) : super(AuthInitial()) {
    on<LoginRequested>(_onLoginRequested);
  }

  Future<void> _onLoginRequested(
    LoginRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoading());
    try {
      final user = await authService.login(event.email, event.password);
      emit(Authenticated(user: user));
    } catch (e) {
      emit(AuthError(message: e.toString()));
    }
  }
}
```

## Dependency Injection

Services are initialized in `main.dart` and passed through the widget tree:

```dart
void main() async {
  // Initialize services
  final storageService = StorageService();
  await storageService.init();

  final apiService = ApiService(storageService);
  final authService = AuthService(apiService, storageService);

  runApp(MyApp(authService: authService));
}
```

## Navigation

Centralized navigation using named routes in `routes.dart`:

```dart
class Routes {
  static const String splash = '/';
  static const String login = '/login';
  static const String home = '/home';
}

// Navigate
Navigator.pushNamed(context, Routes.home);

// Navigate with arguments
Navigator.pushNamed(
  context,
  Routes.serviceDetails,
  arguments: {'serviceId': '123'},
);
```

## Error Handling

### API Errors

Handled in `ApiService` with custom exceptions:

```dart
try {
  final response = await apiService.get('/endpoint');
} on NetworkException catch (e) {
  // Handle network error
} on UnauthorizedException catch (e) {
  // Handle auth error
} on ApiException catch (e) {
  // Handle general API error
}
```

### BLoC Error Handling

```dart
try {
  // API call
} catch (e) {
  emit(ErrorState(message: _handleError(e)));
}

String _handleError(dynamic error) {
  if (error is NetworkException) {
    return AppConstants.errorNetwork;
  } else if (error is UnauthorizedException) {
    return AppConstants.errorUnauthorized;
  }
  return AppConstants.errorGeneral;
}
```

## Data Flow Example: Login

```
1. User enters credentials and taps "Login"
   ↓
2. LoginScreen dispatches LoginRequested event to AuthBloc
   ↓
3. AuthBloc calls AuthService.login()
   ↓
4. AuthService calls ApiService.post('/auth/login')
   ↓
5. ApiService makes HTTP request to backend
   ↓
6. Response received and parsed into UserModel
   ↓
7. Tokens stored in StorageService
   ↓
8. AuthBloc emits Authenticated state with UserModel
   ↓
9. LoginScreen (BlocListener) receives Authenticated state
   ↓
10. Navigate to HomeScreen
```

## Code Organization Best Practices

### Feature-Based Structure

```
presentation/screens/
├── auth/
│   ├── login_screen.dart
│   ├── register_screen.dart
│   └── forgot_password_screen.dart
├── home/
│   ├── home_screen.dart
│   └── main_screen.dart
└── booking/
    ├── services_list_screen.dart
    └── booking_screen.dart
```

### Naming Conventions

- **Files**: snake_case (e.g., `user_profile_screen.dart`)
- **Classes**: PascalCase (e.g., `UserProfileScreen`)
- **Variables/Methods**: camelCase (e.g., `getUserProfile()`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_TIMEOUT`)

### File Naming

- **Screens**: `*_screen.dart`
- **Widgets**: `*_widget.dart`
- **Models**: `*_model.dart`
- **Services**: `*_service.dart`
- **BLoCs**: `*_bloc.dart`, `*_event.dart`, `*_state.dart`

## Testing Strategy

### Unit Tests
- Test BLoC logic
- Test models
- Test services
- Test utilities

### Widget Tests
- Test individual widgets
- Test screen layouts
- Test user interactions

### Integration Tests
- Test complete user flows
- Test API integration
- Test navigation

## Performance Optimization

### Image Caching
```dart
CachedNetworkImage(
  imageUrl: imageUrl,
  placeholder: (context, url) => Shimmer(...),
  errorWidget: (context, url, error) => Icon(Icons.error),
)
```

### Lazy Loading
```dart
ListView.builder(
  itemCount: items.length,
  itemBuilder: (context, index) => ItemWidget(items[index]),
)
```

### Code Splitting
Lazy load screens only when needed using named routes.

## Security Considerations

1. **Token Storage**: Secure storage using SharedPreferences (upgrade to flutter_secure_storage for production)
2. **API Communication**: HTTPS only
3. **Input Validation**: Validate all user inputs
4. **Error Messages**: Don't expose sensitive information in error messages
5. **Authentication**: JWT tokens with refresh token mechanism

## Scalability

The architecture supports:
- Adding new features without affecting existing code
- Multiple developers working on different features
- Easy testing and maintenance
- Code reusability
- Platform expansion (Web, Desktop)

## Future Enhancements

1. **Offline Support**: Cache data locally using Hive
2. **Real-time Updates**: WebSocket integration for live updates
3. **Localization**: Multi-language support using flutter_localizations
4. **Analytics**: Track user behavior with Firebase Analytics
5. **Push Notifications**: Firebase Cloud Messaging integration
6. **Biometric Auth**: Face ID / Touch ID for quick login
7. **Deep Linking**: Handle URLs to specific screens
8. **GraphQL**: Alternative to REST API for better data fetching
