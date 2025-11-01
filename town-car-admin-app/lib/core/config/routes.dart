import 'package:flutter/material.dart';
import '../../presentation/screens/auth/splash_screen.dart';
import '../../presentation/screens/auth/login_screen.dart';
import '../../presentation/screens/dashboard/main_screen.dart';
import '../../presentation/screens/dashboard/dashboard_screen.dart';
import '../../presentation/screens/appointments/appointments_screen.dart';
import '../../presentation/screens/appointments/appointment_details_screen.dart';
import '../../presentation/screens/customers/customers_screen.dart';
import '../../presentation/screens/customers/customer_details_screen.dart';
import '../../presentation/screens/services/services_screen.dart';
import '../../presentation/screens/services/add_service_screen.dart';
import '../../presentation/screens/services/edit_service_screen.dart';
import '../../presentation/screens/staff/staff_screen.dart';
import '../../presentation/screens/staff/add_staff_screen.dart';
import '../../presentation/screens/inventory/inventory_screen.dart';
import '../../presentation/screens/inventory/add_inventory_screen.dart';
import '../../presentation/screens/reports/reports_screen.dart';

/// Application route names
class Routes {
  // Auth Routes
  static const String splash = '/';
  static const String login = '/login';

  // Main Routes
  static const String main = '/main';
  static const String dashboard = '/dashboard';

  // Appointment Routes
  static const String appointments = '/appointments';
  static const String appointmentDetails = '/appointments/details';

  // Customer Routes
  static const String customers = '/customers';
  static const String customerDetails = '/customers/details';

  // Service Routes
  static const String services = '/services';
  static const String addService = '/services/add';
  static const String editService = '/services/edit';

  // Staff Routes
  static const String staff = '/staff';
  static const String addStaff = '/staff/add';

  // Inventory Routes
  static const String inventory = '/inventory';
  static const String addInventory = '/inventory/add';

  // Reports Routes
  static const String reports = '/reports';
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

      // Main Routes
      case Routes.main:
        return MaterialPageRoute(builder: (_) => const MainScreen());

      case Routes.dashboard:
        return MaterialPageRoute(builder: (_) => const DashboardScreen());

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

      // Customer Routes
      case Routes.customers:
        return MaterialPageRoute(builder: (_) => const CustomersScreen());

      case Routes.customerDetails:
        final args = settings.arguments as Map<String, dynamic>?;
        return MaterialPageRoute(
          builder: (_) => CustomerDetailsScreen(
            customerId: args?['customerId'] ?? '',
          ),
        );

      // Service Routes
      case Routes.services:
        return MaterialPageRoute(builder: (_) => const ServicesScreen());

      case Routes.addService:
        return MaterialPageRoute(builder: (_) => const AddServiceScreen());

      case Routes.editService:
        final args = settings.arguments as Map<String, dynamic>?;
        return MaterialPageRoute(
          builder: (_) => EditServiceScreen(
            serviceId: args?['serviceId'] ?? '',
          ),
        );

      // Staff Routes
      case Routes.staff:
        return MaterialPageRoute(builder: (_) => const StaffScreen());

      case Routes.addStaff:
        return MaterialPageRoute(builder: (_) => const AddStaffScreen());

      // Inventory Routes
      case Routes.inventory:
        return MaterialPageRoute(builder: (_) => const InventoryScreen());

      case Routes.addInventory:
        return MaterialPageRoute(builder: (_) => const AddInventoryScreen());

      // Reports Routes
      case Routes.reports:
        return MaterialPageRoute(builder: (_) => const ReportsScreen());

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
