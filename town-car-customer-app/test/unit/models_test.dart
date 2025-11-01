import 'package:flutter_test/flutter_test.dart';
import 'package:town_car_customer_app/data/models/user_model.dart';
import 'package:town_car_customer_app/data/models/vehicle_model.dart';
import 'package:town_car_customer_app/data/models/service_model.dart';
import 'package:town_car_customer_app/data/models/appointment_model.dart';

void main() {
  group('User Model Tests', () {
    test('should create UserModel from JSON', () {
      final json = {
        'id': '1',
        'email': 'test@example.com',
        'firstName': 'John',
        'lastName': 'Doe',
        'phone': '+1234567890',
        'role': 'customer',
      };

      final user = UserModel.fromJson(json);

      expect(user.id, '1');
      expect(user.email, 'test@example.com');
      expect(user.firstName, 'John');
      expect(user.lastName, 'Doe');
      expect(user.phone, '+1234567890');
      expect(user.role, 'customer');
    });

    test('should convert UserModel to JSON', () {
      final user = UserModel(
        id: '1',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
        role: 'customer',
      );

      final json = user.toJson();

      expect(json['id'], '1');
      expect(json['email'], 'test@example.com');
      expect(json['firstName'], 'John');
      expect(json['lastName'], 'Doe');
    });

    test('should get full name', () {
      final user = UserModel(
        id: '1',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
        role: 'customer',
      );

      expect(user.fullName, 'John Doe');
    });

    test('should handle equality', () {
      final user1 = UserModel(
        id: '1',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
        role: 'customer',
      );

      final user2 = UserModel(
        id: '1',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
        role: 'customer',
      );

      expect(user1, equals(user2));
    });
  });

  group('Vehicle Model Tests', () => {
    test('should create VehicleModel from JSON', () {
      final json = {
        'id': '1',
        'userId': 'user1',
        'make': 'Toyota',
        'model': 'Camry',
        'year': 2020,
        'vin': 'TEST1234567890ABC',
        'licensePlate': 'ABC123',
        'color': 'Silver',
        'mileage': 50000,
      };

      final vehicle = VehicleModel.fromJson(json);

      expect(vehicle.id, '1');
      expect(vehicle.make, 'Toyota');
      expect(vehicle.model, 'Camry');
      expect(vehicle.year, 2020);
      expect(vehicle.vin, 'TEST1234567890ABC');
    });

    test('should convert VehicleModel to JSON', () {
      final vehicle = VehicleModel(
        id: '1',
        userId: 'user1',
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
        vin: 'TEST1234567890ABC',
        licensePlate: 'ABC123',
        color: 'Silver',
        mileage: 50000,
      );

      final json = vehicle.toJson();

      expect(json['make'], 'Toyota');
      expect(json['model'], 'Camry');
      expect(json['year'], 2020);
    });

    test('should get display name', () {
      final vehicle = VehicleModel(
        id: '1',
        userId: 'user1',
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
        vin: 'TEST1234567890ABC',
        licensePlate: 'ABC123',
        color: 'Silver',
        mileage: 50000,
      );

      expect(vehicle.displayName, '2020 Toyota Camry');
    });

    test('should validate VIN length', () {
      expect(
        () => VehicleModel(
          id: '1',
          userId: 'user1',
          make: 'Toyota',
          model: 'Camry',
          year: 2020,
          vin: 'SHORT',
          licensePlate: 'ABC123',
          color: 'Silver',
          mileage: 50000,
        ),
        throwsArgumentError,
      );
    });
  });

  group('Service Model Tests', () {
    test('should create ServiceModel from JSON', () {
      final json = {
        'id': '1',
        'name': 'Oil Change',
        'description': 'Complete oil change service',
        'price': 49.99,
        'duration': 30,
        'category': 'maintenance',
        'isActive': true,
      };

      final service = ServiceModel.fromJson(json);

      expect(service.id, '1');
      expect(service.name, 'Oil Change');
      expect(service.price, 49.99);
      expect(service.duration, 30);
    });

    test('should format price correctly', () {
      final service = ServiceModel(
        id: '1',
        name: 'Oil Change',
        description: 'Complete oil change service',
        price: 49.99,
        duration: 30,
        category: 'maintenance',
        isActive: true,
      );

      expect(service.formattedPrice, '\$49.99');
    });

    test('should format duration correctly', () {
      final service = ServiceModel(
        id: '1',
        name: 'Oil Change',
        description: 'Complete oil change service',
        price: 49.99,
        duration: 45,
        category: 'maintenance',
        isActive: true,
      );

      expect(service.formattedDuration, '45 min');
    });

    test('should handle hours in duration', () {
      final service = ServiceModel(
        id: '1',
        name: 'Major Service',
        description: 'Complete major service',
        price: 199.99,
        duration: 120,
        category: 'maintenance',
        isActive: true,
      );

      expect(service.formattedDuration, '2 hr');
    });
  });

  group('Appointment Model Tests', () {
    test('should create AppointmentModel from JSON', () {
      final json = {
        'id': '1',
        'userId': 'user1',
        'vehicleId': 'vehicle1',
        'serviceId': 'service1',
        'status': 'pending',
        'scheduledDate': '2024-12-01T10:00:00Z',
        'notes': 'Regular maintenance',
      };

      final appointment = AppointmentModel.fromJson(json);

      expect(appointment.id, '1');
      expect(appointment.status, 'pending');
      expect(appointment.notes, 'Regular maintenance');
    });

    test('should parse date correctly', () {
      final json = {
        'id': '1',
        'userId': 'user1',
        'vehicleId': 'vehicle1',
        'serviceId': 'service1',
        'status': 'pending',
        'scheduledDate': '2024-12-01T10:00:00Z',
      };

      final appointment = AppointmentModel.fromJson(json);

      expect(appointment.scheduledDate, isA<DateTime>());
      expect(appointment.scheduledDate.year, 2024);
      expect(appointment.scheduledDate.month, 12);
      expect(appointment.scheduledDate.day, 1);
    });

    test('should check if appointment is upcoming', () {
      final futureDate = DateTime.now().add(Duration(days: 1));
      final appointment = AppointmentModel(
        id: '1',
        userId: 'user1',
        vehicleId: 'vehicle1',
        serviceId: 'service1',
        status: 'confirmed',
        scheduledDate: futureDate,
      );

      expect(appointment.isUpcoming, true);
    });

    test('should check if appointment is past', () {
      final pastDate = DateTime.now().subtract(Duration(days: 1));
      final appointment = AppointmentModel(
        id: '1',
        userId: 'user1',
        vehicleId: 'vehicle1',
        serviceId: 'service1',
        status: 'completed',
        scheduledDate: pastDate,
      );

      expect(appointment.isPast, true);
    });

    test('should format date correctly', () {
      final date = DateTime(2024, 12, 1, 10, 30);
      final appointment = AppointmentModel(
        id: '1',
        userId: 'user1',
        vehicleId: 'vehicle1',
        serviceId: 'service1',
        status: 'confirmed',
        scheduledDate: date,
      );

      expect(appointment.formattedDate, '12/01/2024');
      expect(appointment.formattedTime, '10:30 AM');
    });

    test('should determine appointment status color', () {
      final statuses = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];

      for (final status in statuses) {
        final appointment = AppointmentModel(
          id: '1',
          userId: 'user1',
          vehicleId: 'vehicle1',
          serviceId: 'service1',
          status: status,
          scheduledDate: DateTime.now(),
        );

        expect(appointment.statusColor, isNotNull);
      }
    });

    test('should check if appointment can be cancelled', () {
      final appointment = AppointmentModel(
        id: '1',
        userId: 'user1',
        vehicleId: 'vehicle1',
        serviceId: 'service1',
        status: 'pending',
        scheduledDate: DateTime.now().add(Duration(days: 1)),
      );

      expect(appointment.canBeCancelled, true);

      final completedAppointment = AppointmentModel(
        id: '2',
        userId: 'user1',
        vehicleId: 'vehicle1',
        serviceId: 'service1',
        status: 'completed',
        scheduledDate: DateTime.now(),
      );

      expect(completedAppointment.canBeCancelled, false);
    });
  });

  group('Model Validation Tests', () {
    test('should reject invalid email format', () {
      expect(
        () => UserModel(
          id: '1',
          email: 'invalid-email',
          firstName: 'John',
          lastName: 'Doe',
          phone: '+1234567890',
          role: 'customer',
        ),
        throwsArgumentError,
      );
    });

    test('should reject invalid phone format', () {
      expect(
        () => UserModel(
          id: '1',
          email: 'test@example.com',
          firstName: 'John',
          lastName: 'Doe',
          phone: '123',
          role: 'customer',
        ),
        throwsArgumentError,
      );
    });

    test('should reject invalid vehicle year', () {
      expect(
        () => VehicleModel(
          id: '1',
          userId: 'user1',
          make: 'Toyota',
          model: 'Camry',
          year: 1899,
          vin: 'TEST1234567890ABC',
          licensePlate: 'ABC123',
          color: 'Silver',
          mileage: 50000,
        ),
        throwsArgumentError,
      );
    });

    test('should reject negative service price', () {
      expect(
        () => ServiceModel(
          id: '1',
          name: 'Oil Change',
          description: 'Complete oil change service',
          price: -10.0,
          duration: 30,
          category: 'maintenance',
          isActive: true,
        ),
        throwsArgumentError,
      );
    });
  });
}
