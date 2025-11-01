import 'package:flutter/material.dart';
import '../../presentation/screens/auth/splash_screen.dart';
import '../../presentation/screens/auth/login_screen.dart';
import '../../presentation/screens/auth/register_screen.dart';
import '../../presentation/screens/auth/forgot_password_screen.dart';
import '../../presentation/screens/home/main_screen.dart';
import '../../presentation/screens/home/home_screen.dart';
import '../../presentation/screens/booking/services_list_screen.dart';
import '../../presentation/screens/booking/service_details_screen.dart';
import '../../presentation/screens/booking/booking_screen.dart';
import '../../presentation/screens/booking/booking_confirmation_screen.dart';
import '../../presentation/screens/vehicles/vehicles_screen.dart';
import '../../presentation/screens/vehicles/add_vehicle_screen.dart';
import '../../presentation/screens/appointments/appointments_screen.dart';
import '../../presentation/screens/appointments/appointment_details_screen.dart';
import '../../presentation/screens/payments/payment_screen.dart';
import '../../presentation/screens/payments/payment_methods_screen.dart';
import '../../presentation/screens/profile/profile_screen.dart';
import '../../presentation/screens/profile/edit_profile_screen.dart';
import '../../presentation/screens/profile/settings_screen.dart';

/// Application route names
class Routes {
  // Auth Routes
  static const String splash = '/';
  static const String login = '/login';
  static const String register = '/register';
  static const String forgotPassword = '/forgot-password';

  // Main Routes
  static const String main = '/main';
  static const String home = '/home';

  // Booking Routes
  static const String servicesList = '/services';
  static const String serviceDetails = '/services/details';
  static const String booking = '/booking';
  static const String bookingConfirmation = '/booking/confirmation';

  // Vehicle Routes
  static const String vehicles = '/vehicles';
  static const String addVehicle = '/vehicles/add';

  // Appointment Routes
  static const String appointments = '/appointments';
  static const String appointmentDetails = '/appointments/details';

  // Payment Routes
  static const String payment = '/payment';
  static const String paymentMethods = '/payment/methods';
  static const String paymentHistory = '/payment/history';
  static const String receipt = '/payment/receipt';

  // Notification Routes
  static const String notifications = '/notifications';

  // Profile Routes
  static const String profile = '/profile';
  static const String editProfile = '/profile/edit';
  static const String settings = '/settings';
}

/// Application route generator
class AppRouter {
  static Route<dynamic> generateRoute(RouteSettings settings) {
    switch (settings.name) {
      // Auth Routes
      case Routes.splash:
        return MaterialPageRoute(builder: (_) => const SplashScreen());

      case Routes.login:
        return MaterialPageRoute(builder: (_) => const LoginScreen());

      case Routes.register:
        return MaterialPageRoute(builder: (_) => const RegisterScreen());

      case Routes.forgotPassword:
        return MaterialPageRoute(builder: (_) => const ForgotPasswordScreen());

      // Main Routes
      case Routes.main:
        return MaterialPageRoute(builder: (_) => const MainScreen());

      case Routes.home:
        return MaterialPageRoute(builder: (_) => const HomeScreen());

      // Booking Routes
      case Routes.servicesList:
        return MaterialPageRoute(builder: (_) => const ServicesListScreen());

      case Routes.serviceDetails:
        final args = settings.arguments as Map<String, dynamic>?;
        return MaterialPageRoute(
          builder: (_) => ServiceDetailsScreen(
            serviceId: args?['serviceId'] ?? '',
          ),
        );

      case Routes.booking:
        final args = settings.arguments as Map<String, dynamic>?;
        return MaterialPageRoute(
          builder: (_) => BookingScreen(
            serviceId: args?['serviceId'] ?? '',
          ),
        );

      case Routes.bookingConfirmation:
        final args = settings.arguments as Map<String, dynamic>?;
        return MaterialPageRoute(
          builder: (_) => BookingConfirmationScreen(
            bookingId: args?['bookingId'] ?? '',
          ),
        );

      // Vehicle Routes
      case Routes.vehicles:
        return MaterialPageRoute(builder: (_) => const VehiclesScreen());

      case Routes.addVehicle:
        return MaterialPageRoute(builder: (_) => const AddVehicleScreen());

      // Appointment Routes
      case Routes.appointments:
        return MaterialPageRoute(builder: (_) => const AppointmentsScreen());

      case Routes.appointmentDetails:
        final args = settings.arguments as Map<String, dynamic>?;
        return MaterialPageRoute(
          builder: (_) => AppointmentDetailsScreen(
            appointmentId: args?['appointmentId'] ?? '',
          ),
        );

      // Payment Routes
      case Routes.payment:
        final args = settings.arguments as Map<String, dynamic>?;
        return MaterialPageRoute(
          builder: (_) => PaymentScreen(
            bookingId: args?['bookingId'] ?? '',
            amount: args?['amount'] ?? 0.0,
          ),
        );

      case Routes.paymentMethods:
        return MaterialPageRoute(builder: (_) => const PaymentMethodsScreen());

      // Profile Routes
      case Routes.profile:
        return MaterialPageRoute(builder: (_) => const ProfileScreen());

      case Routes.editProfile:
        return MaterialPageRoute(builder: (_) => const EditProfileScreen());

      case Routes.settings:
        return MaterialPageRoute(builder: (_) => const SettingsScreen());

      // Default Route
      default:
        return MaterialPageRoute(
          builder: (_) => Scaffold(
            body: Center(
              child: Text('No route defined for ${settings.name}'),
            ),
          ),
        );
    }
  }

  /// Navigate to a route
  static Future<T?> navigateTo<T>(BuildContext context, String routeName,
      {Object? arguments}) {
    return Navigator.pushNamed<T>(
      context,
      routeName,
      arguments: arguments,
    );
  }

  /// Navigate to a route and remove all previous routes
  static Future<T?> navigateAndRemoveUntil<T>(
      BuildContext context, String routeName,
      {Object? arguments}) {
    return Navigator.pushNamedAndRemoveUntil<T>(
      context,
      routeName,
      (route) => false,
      arguments: arguments,
    );
  }

  /// Navigate to a route and remove until a specific route
  static Future<T?> navigateAndRemoveUntilRoute<T>(
    BuildContext context,
    String routeName,
    String untilRoute, {
    Object? arguments,
  }) {
    return Navigator.pushNamedAndRemoveUntil<T>(
      context,
      routeName,
      ModalRoute.withName(untilRoute),
      arguments: arguments,
    );
  }

  /// Replace current route with a new route
  static Future<T?> navigateReplace<T>(
    BuildContext context,
    String routeName, {
    Object? arguments,
  }) {
    return Navigator.pushReplacementNamed<T, void>(
      context,
      routeName,
      arguments: arguments,
    );
  }

  /// Go back to previous route
  static void goBack(BuildContext context, {Object? result}) {
    Navigator.pop(context, result);
  }

  /// Check if can go back
  static bool canGoBack(BuildContext context) {
    return Navigator.canPop(context);
  }
}
