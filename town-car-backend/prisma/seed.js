const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data (in reverse order of dependencies)
  console.log('🗑️  Clearing existing data...');
  await prisma.auditLog.deleteMany();
  await prisma.document.deleteMany();
  await prisma.inventoryUsage.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.staffSchedule.deleteMany();
  await prisma.maintenanceReminder.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.review.deleteMany();
  await prisma.loyaltyTransaction.deleteMany();
  await prisma.paymentMethod.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.serviceHistory.deleteMany();
  await prisma.appointmentService.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.packageService.deleteMany();
  await prisma.servicePackage.deleteMany();
  await prisma.service.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.vehicleModel.deleteMany();
  await prisma.vehicleMake.deleteMany();
  await prisma.address.deleteMany();
  await prisma.staff.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  // Hash password for all users
  const hashedPassword = await bcrypt.hash('Password123!', 10);

  // ============================================
  // 1. CREATE USERS
  // ============================================
  console.log('👤 Creating users...');

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@towncar.com',
      phone: '+1234567890',
      passwordHash: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      isActive: true,
      isVerified: true,
      loyaltyPoints: 0,
    },
  });

  const managerUser = await prisma.user.create({
    data: {
      email: 'manager@towncar.com',
      phone: '+1234567891',
      passwordHash: hashedPassword,
      firstName: 'John',
      lastName: 'Manager',
      role: 'MANAGER',
      isActive: true,
      isVerified: true,
      loyaltyPoints: 0,
    },
  });

  const staff1User = await prisma.user.create({
    data: {
      email: 'mechanic1@towncar.com',
      phone: '+1234567892',
      passwordHash: hashedPassword,
      firstName: 'Mike',
      lastName: 'Johnson',
      role: 'STAFF',
      isActive: true,
      isVerified: true,
      loyaltyPoints: 0,
    },
  });

  const staff2User = await prisma.user.create({
    data: {
      email: 'mechanic2@towncar.com',
      phone: '+1234567893',
      passwordHash: hashedPassword,
      firstName: 'Sarah',
      lastName: 'Williams',
      role: 'STAFF',
      isActive: true,
      isVerified: true,
      loyaltyPoints: 0,
    },
  });

  const customer1User = await prisma.user.create({
    data: {
      email: 'john.doe@email.com',
      phone: '+1234567894',
      passwordHash: hashedPassword,
      firstName: 'John',
      lastName: 'Doe',
      role: 'CUSTOMER',
      isActive: true,
      isVerified: true,
      loyaltyPoints: 150,
    },
  });

  const customer2User = await prisma.user.create({
    data: {
      email: 'jane.smith@email.com',
      phone: '+1234567895',
      passwordHash: hashedPassword,
      firstName: 'Jane',
      lastName: 'Smith',
      role: 'CUSTOMER',
      isActive: true,
      isVerified: true,
      loyaltyPoints: 250,
    },
  });

  const customer3User = await prisma.user.create({
    data: {
      email: 'robert.brown@email.com',
      phone: '+1234567896',
      passwordHash: hashedPassword,
      firstName: 'Robert',
      lastName: 'Brown',
      role: 'CUSTOMER',
      isActive: true,
      isVerified: true,
      loyaltyPoints: 75,
    },
  });

  // ============================================
  // 2. CREATE STAFF PROFILES
  // ============================================
  console.log('👨‍🔧 Creating staff profiles...');

  const staff1 = await prisma.staff.create({
    data: {
      userId: staff1User.id,
      employeeId: 'EMP001',
      position: 'Senior Mechanic',
      department: 'Service',
      hireDate: new Date('2020-01-15'),
      hourlyRate: 35.50,
      specialization: ['Engine Repair', 'Transmission', 'Diagnostics'],
      certifications: ['ASE Master Technician', 'EPA 609'],
      isAvailable: true,
    },
  });

  const staff2 = await prisma.staff.create({
    data: {
      userId: staff2User.id,
      employeeId: 'EMP002',
      position: 'Mechanic',
      department: 'Service',
      hireDate: new Date('2021-06-01'),
      hourlyRate: 28.00,
      specialization: ['Brake Service', 'Tire Service', 'Oil Change'],
      certifications: ['ASE Brake Certification'],
      isAvailable: true,
    },
  });

  // ============================================
  // 3. CREATE CUSTOMER PROFILES
  // ============================================
  console.log('👥 Creating customer profiles...');

  const customer1 = await prisma.customer.create({
    data: {
      userId: customer1User.id,
      dateOfBirth: new Date('1985-03-15'),
      preferredContactTime: '9:00 AM - 5:00 PM',
      emergencyContact: 'Mary Doe',
      emergencyPhone: '+1234567800',
      notes: 'Prefers morning appointments',
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      userId: customer2User.id,
      dateOfBirth: new Date('1990-07-22'),
      preferredContactTime: '2:00 PM - 6:00 PM',
      emergencyContact: 'Tom Smith',
      emergencyPhone: '+1234567801',
      notes: 'Allergic to certain cleaning products',
    },
  });

  const customer3 = await prisma.customer.create({
    data: {
      userId: customer3User.id,
      dateOfBirth: new Date('1978-11-30'),
      preferredContactTime: 'Anytime',
      emergencyContact: 'Lisa Brown',
      emergencyPhone: '+1234567802',
    },
  });

  // ============================================
  // 4. CREATE ADDRESSES
  // ============================================
  console.log('📍 Creating addresses...');

  await prisma.address.createMany({
    data: [
      {
        userId: customer1User.id,
        addressType: 'HOME',
        street: '123 Main Street',
        city: 'Springfield',
        state: 'IL',
        postalCode: '62701',
        country: 'USA',
        isDefault: true,
        latitude: 39.7817,
        longitude: -89.6501,
      },
      {
        userId: customer2User.id,
        addressType: 'HOME',
        street: '456 Oak Avenue',
        city: 'Chicago',
        state: 'IL',
        postalCode: '60601',
        country: 'USA',
        isDefault: true,
        latitude: 41.8781,
        longitude: -87.6298,
      },
      {
        userId: customer3User.id,
        addressType: 'HOME',
        street: '789 Elm Drive',
        city: 'Naperville',
        state: 'IL',
        postalCode: '60540',
        country: 'USA',
        isDefault: true,
        latitude: 41.7508,
        longitude: -88.1535,
      },
    ],
  });

  // ============================================
  // 5. CREATE VEHICLE MAKES & MODELS
  // ============================================
  console.log('🚗 Creating vehicle makes and models...');

  const toyota = await prisma.vehicleMake.create({
    data: {
      name: 'Toyota',
      country: 'Japan',
      isActive: true,
    },
  });

  const honda = await prisma.vehicleMake.create({
    data: {
      name: 'Honda',
      country: 'Japan',
      isActive: true,
    },
  });

  const ford = await prisma.vehicleMake.create({
    data: {
      name: 'Ford',
      country: 'USA',
      isActive: true,
    },
  });

  const chevrolet = await prisma.vehicleMake.create({
    data: {
      name: 'Chevrolet',
      country: 'USA',
      isActive: true,
    },
  });

  const nissan = await prisma.vehicleMake.create({
    data: {
      name: 'Nissan',
      country: 'Japan',
      isActive: true,
    },
  });

  // Toyota Models
  const camry = await prisma.vehicleModel.create({
    data: {
      makeId: toyota.id,
      name: 'Camry',
      year: 2022,
      bodyType: 'Sedan',
      engineType: 'Gasoline',
      isActive: true,
    },
  });

  const rav4 = await prisma.vehicleModel.create({
    data: {
      makeId: toyota.id,
      name: 'RAV4',
      year: 2023,
      bodyType: 'SUV',
      engineType: 'Hybrid',
      isActive: true,
    },
  });

  // Honda Models
  const accord = await prisma.vehicleModel.create({
    data: {
      makeId: honda.id,
      name: 'Accord',
      year: 2021,
      bodyType: 'Sedan',
      engineType: 'Gasoline',
      isActive: true,
    },
  });

  const crv = await prisma.vehicleModel.create({
    data: {
      makeId: honda.id,
      name: 'CR-V',
      year: 2023,
      bodyType: 'SUV',
      engineType: 'Gasoline',
      isActive: true,
    },
  });

  // Ford Models
  const f150 = await prisma.vehicleModel.create({
    data: {
      makeId: ford.id,
      name: 'F-150',
      year: 2022,
      bodyType: 'Truck',
      engineType: 'Gasoline',
      isActive: true,
    },
  });

  // ============================================
  // 6. CREATE VEHICLES
  // ============================================
  console.log('🚙 Creating vehicles...');

  const vehicle1 = await prisma.vehicle.create({
    data: {
      customerId: customer1.id,
      makeId: toyota.id,
      modelId: camry.id,
      vin: '1HGBH41JXMN109186',
      licensePlate: 'ABC123',
      year: 2022,
      color: 'Silver',
      mileage: 15000,
      fuelType: 'Gasoline',
      transmissionType: 'Automatic',
      engineSize: '2.5L',
      nickname: 'My Camry',
      insuranceProvider: 'State Farm',
      insurancePolicyNumber: 'SF123456',
      insuranceExpiryDate: new Date('2025-12-31'),
      insuranceStatus: 'ACTIVE',
      registrationNumber: 'REG123456',
      registrationExpiry: new Date('2025-06-30'),
      isActive: true,
    },
  });

  const vehicle2 = await prisma.vehicle.create({
    data: {
      customerId: customer2.id,
      makeId: honda.id,
      modelId: crv.id,
      vin: '2HGBH41JXMN109187',
      licensePlate: 'XYZ789',
      year: 2023,
      color: 'Black',
      mileage: 8500,
      fuelType: 'Gasoline',
      transmissionType: 'Automatic',
      engineSize: '1.5L Turbo',
      nickname: 'Family SUV',
      insuranceProvider: 'Allstate',
      insurancePolicyNumber: 'AL789012',
      insuranceExpiryDate: new Date('2025-11-30'),
      insuranceStatus: 'ACTIVE',
      registrationNumber: 'REG789012',
      registrationExpiry: new Date('2025-05-31'),
      isActive: true,
    },
  });

  const vehicle3 = await prisma.vehicle.create({
    data: {
      customerId: customer3.id,
      makeId: ford.id,
      modelId: f150.id,
      vin: '3HGBH41JXMN109188',
      licensePlate: 'TRK456',
      year: 2022,
      color: 'Blue',
      mileage: 22000,
      fuelType: 'Gasoline',
      transmissionType: 'Automatic',
      engineSize: '3.5L V6',
      nickname: 'Work Truck',
      insuranceProvider: 'Progressive',
      insurancePolicyNumber: 'PR345678',
      insuranceExpiryDate: new Date('2025-10-31'),
      insuranceStatus: 'ACTIVE',
      registrationNumber: 'REG345678',
      registrationExpiry: new Date('2025-04-30'),
      isActive: true,
    },
  });

  // ============================================
  // 7. CREATE SERVICES
  // ============================================
  console.log('🔧 Creating services...');

  const oilChange = await prisma.service.create({
    data: {
      name: 'Oil Change',
      description: 'Complete oil change with filter replacement',
      category: 'OIL_CHANGE',
      basePrice: 49.99,
      duration: 30,
      isActive: true,
      requiresInspection: false,
      warrantyDuration: 90,
      popularityScore: 100,
    },
  });

  const brakeService = await prisma.service.create({
    data: {
      name: 'Brake Pad Replacement',
      description: 'Replace front or rear brake pads',
      category: 'BRAKE_SERVICE',
      basePrice: 199.99,
      duration: 120,
      isActive: true,
      requiresInspection: true,
      warrantyDuration: 180,
      popularityScore: 85,
    },
  });

  const tireRotation = await prisma.service.create({
    data: {
      name: 'Tire Rotation',
      description: 'Rotate all four tires and check alignment',
      category: 'TIRE_SERVICE',
      basePrice: 39.99,
      duration: 45,
      isActive: true,
      requiresInspection: false,
      warrantyDuration: 30,
      popularityScore: 90,
    },
  });

  const engineDiagnostic = await prisma.service.create({
    data: {
      name: 'Engine Diagnostic',
      description: 'Comprehensive engine diagnostic scan',
      category: 'DIAGNOSTIC',
      basePrice: 89.99,
      duration: 60,
      isActive: true,
      requiresInspection: true,
      warrantyDuration: 0,
      popularityScore: 70,
    },
  });

  const acService = await prisma.service.create({
    data: {
      name: 'AC Recharge',
      description: 'Air conditioning refrigerant recharge',
      category: 'AC_HEATING',
      basePrice: 129.99,
      duration: 90,
      isActive: true,
      requiresInspection: true,
      warrantyDuration: 60,
      popularityScore: 65,
    },
  });

  const batteryReplacement = await prisma.service.create({
    data: {
      name: 'Battery Replacement',
      description: 'Replace car battery with new one',
      category: 'BATTERY',
      basePrice: 159.99,
      duration: 30,
      isActive: true,
      requiresInspection: false,
      warrantyDuration: 365,
      popularityScore: 75,
    },
  });

  // ============================================
  // 8. CREATE SERVICE PACKAGES
  // ============================================
  console.log('📦 Creating service packages...');

  const basicMaintenance = await prisma.servicePackage.create({
    data: {
      name: 'Basic Maintenance Package',
      description: 'Essential maintenance services for your vehicle',
      totalPrice: 79.99,
      discountPercent: 10,
      isActive: true,
      validFrom: new Date('2025-01-01'),
      validUntil: new Date('2025-12-31'),
    },
  });

  await prisma.packageService.createMany({
    data: [
      {
        packageId: basicMaintenance.id,
        serviceId: oilChange.id,
        quantity: 1,
        displayOrder: 1,
      },
      {
        packageId: basicMaintenance.id,
        serviceId: tireRotation.id,
        quantity: 1,
        displayOrder: 2,
      },
    ],
  });

  // ============================================
  // 9. CREATE APPOINTMENTS
  // ============================================
  console.log('📅 Creating appointments...');

  const appointment1 = await prisma.appointment.create({
    data: {
      appointmentNumber: 'APT-2025-0001',
      customerId: customer1User.id,
      vehicleId: vehicle1.id,
      staffId: staff1.id,
      scheduledAt: new Date('2025-11-05T10:00:00Z'),
      status: 'COMPLETED',
      estimatedCost: 49.99,
      actualCost: 49.99,
      estimatedDuration: 30,
      actualDuration: 28,
      notes: 'Regular oil change',
      completedAt: new Date('2025-11-05T10:28:00Z'),
      reminderSent: true,
    },
  });

  const appointment2 = await prisma.appointment.create({
    data: {
      appointmentNumber: 'APT-2025-0002',
      customerId: customer2User.id,
      vehicleId: vehicle2.id,
      staffId: staff2.id,
      scheduledAt: new Date('2025-11-10T14:00:00Z'),
      status: 'CONFIRMED',
      estimatedCost: 199.99,
      estimatedDuration: 120,
      notes: 'Brake noise issue',
      reminderSent: true,
    },
  });

  const appointment3 = await prisma.appointment.create({
    data: {
      appointmentNumber: 'APT-2025-0003',
      customerId: customer3User.id,
      vehicleId: vehicle3.id,
      staffId: staff1.id,
      scheduledAt: new Date('2025-11-15T09:00:00Z'),
      status: 'PENDING',
      estimatedCost: 89.99,
      estimatedDuration: 60,
      notes: 'Check engine light on',
      reminderSent: false,
    },
  });

  // ============================================
  // 10. CREATE APPOINTMENT SERVICES
  // ============================================
  console.log('🔗 Linking services to appointments...');

  await prisma.appointmentService.create({
    data: {
      appointmentId: appointment1.id,
      serviceId: oilChange.id,
      quantity: 1,
      unitPrice: 49.99,
      totalPrice: 49.99,
      taxAmount: 4.00,
      isCompleted: true,
    },
  });

  await prisma.appointmentService.create({
    data: {
      appointmentId: appointment2.id,
      serviceId: brakeService.id,
      quantity: 1,
      unitPrice: 199.99,
      totalPrice: 199.99,
      taxAmount: 16.00,
      isCompleted: false,
    },
  });

  await prisma.appointmentService.create({
    data: {
      appointmentId: appointment3.id,
      serviceId: engineDiagnostic.id,
      quantity: 1,
      unitPrice: 89.99,
      totalPrice: 89.99,
      taxAmount: 7.20,
      isCompleted: false,
    },
  });

  // ============================================
  // 11. CREATE PAYMENTS
  // ============================================
  console.log('💳 Creating payments...');

  await prisma.payment.create({
    data: {
      appointmentId: appointment1.id,
      amount: 49.99,
      taxAmount: 4.00,
      totalAmount: 53.99,
      currency: 'USD',
      status: 'COMPLETED',
      method: 'CREDIT_CARD',
      stripePaymentId: 'pi_test_123456789',
      transactionDate: new Date('2025-11-05T10:30:00Z'),
      paidAt: new Date('2025-11-05T10:30:00Z'),
    },
  });

  // ============================================
  // 12. CREATE REVIEWS
  // ============================================
  console.log('⭐ Creating reviews...');

  await prisma.review.create({
    data: {
      appointmentId: appointment1.id,
      customerId: customer1User.id,
      rating: 5,
      comment: 'Excellent service! Very professional and quick.',
      serviceQuality: 5,
      staffBehavior: 5,
      cleanliness: 4,
      valueForMoney: 5,
      isPublished: true,
    },
  });

  // ============================================
  // 13. CREATE SERVICE HISTORY
  // ============================================
  console.log('📝 Creating service history...');

  await prisma.serviceHistory.create({
    data: {
      vehicleId: vehicle1.id,
      serviceId: oilChange.id,
      appointmentId: appointment1.id,
      servicedAt: new Date('2025-11-05T10:28:00Z'),
      mileageAtService: 15000,
      cost: 49.99,
      performedBy: 'Mike Johnson',
      notes: 'Used synthetic oil 5W-30',
      nextServiceDue: new Date('2026-02-05'),
      nextServiceMileage: 18000,
    },
  });

  // ============================================
  // 14. CREATE LOYALTY TRANSACTIONS
  // ============================================
  console.log('🎁 Creating loyalty transactions...');

  await prisma.loyaltyTransaction.createMany({
    data: [
      {
        userId: customer1User.id,
        type: 'EARNED',
        points: 50,
        description: 'Points earned from appointment APT-2025-0001',
        appointmentId: appointment1.id,
      },
      {
        userId: customer2User.id,
        type: 'EARNED',
        points: 100,
        description: 'Welcome bonus',
      },
      {
        userId: customer2User.id,
        type: 'EARNED',
        points: 150,
        description: 'Referral bonus',
      },
    ],
  });

  // ============================================
  // 15. CREATE NOTIFICATIONS
  // ============================================
  console.log('🔔 Creating notifications...');

  await prisma.notification.createMany({
    data: [
      {
        userId: customer1User.id,
        type: 'SERVICE_COMPLETED',
        status: 'DELIVERED',
        title: 'Service Completed',
        message: 'Your oil change has been completed successfully!',
        sentAt: new Date('2025-11-05T10:30:00Z'),
      },
      {
        userId: customer2User.id,
        type: 'APPOINTMENT_CONFIRMED',
        status: 'DELIVERED',
        title: 'Appointment Confirmed',
        message: 'Your appointment for November 10 has been confirmed.',
        sentAt: new Date('2025-11-01T09:00:00Z'),
      },
      {
        userId: customer3User.id,
        type: 'APPOINTMENT_REMINDER',
        status: 'PENDING',
        title: 'Appointment Reminder',
        message: 'Reminder: You have an appointment on November 15 at 9:00 AM.',
        scheduledFor: new Date('2025-11-14T09:00:00Z'),
      },
    ],
  });

  // ============================================
  // 16. CREATE MAINTENANCE REMINDERS
  // ============================================
  console.log('🛠️ Creating maintenance reminders...');

  await prisma.maintenanceReminder.createMany({
    data: [
      {
        vehicleId: vehicle1.id,
        serviceType: 'Oil Change',
        description: 'Next oil change due',
        dueDate: new Date('2026-02-05'),
        dueMileage: 18000,
        reminderSent: false,
        isCompleted: false,
      },
      {
        vehicleId: vehicle2.id,
        serviceType: 'Tire Rotation',
        description: 'Tire rotation recommended',
        dueDate: new Date('2025-12-01'),
        dueMileage: 12000,
        reminderSent: false,
        isCompleted: false,
      },
    ],
  });

  // ============================================
  // 17. CREATE INVENTORY
  // ============================================
  console.log('📦 Creating inventory items...');

  await prisma.inventory.createMany({
    data: [
      {
        itemName: 'Synthetic Motor Oil 5W-30',
        itemCode: 'OIL-5W30-SYN',
        description: 'Fully synthetic motor oil',
        category: 'Oil & Fluids',
        quantity: 120,
        unitPrice: 8.99,
        reorderLevel: 30,
        reorderQuantity: 100,
        supplier: 'Mobil 1',
        location: 'Warehouse A-12',
        isActive: true,
      },
      {
        itemName: 'Oil Filter - Standard',
        itemCode: 'FILTER-OIL-STD',
        description: 'Standard oil filter for most vehicles',
        category: 'Filters',
        quantity: 85,
        unitPrice: 5.49,
        reorderLevel: 20,
        reorderQuantity: 75,
        supplier: 'Fram',
        location: 'Warehouse B-05',
        isActive: true,
      },
      {
        itemName: 'Brake Pad Set - Front',
        itemCode: 'BRAKE-PAD-FRONT',
        description: 'Front brake pad set - premium quality',
        category: 'Brakes',
        quantity: 45,
        unitPrice: 45.00,
        reorderLevel: 15,
        reorderQuantity: 40,
        supplier: 'Brembo',
        location: 'Warehouse C-08',
        isActive: true,
      },
      {
        itemName: 'Air Filter',
        itemCode: 'FILTER-AIR-STD',
        description: 'Standard air filter',
        category: 'Filters',
        quantity: 65,
        unitPrice: 12.99,
        reorderLevel: 20,
        reorderQuantity: 60,
        supplier: 'K&N',
        location: 'Warehouse B-06',
        isActive: true,
      },
    ],
  });

  // ============================================
  // 18. CREATE STAFF SCHEDULES
  // ============================================
  console.log('📆 Creating staff schedules...');

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  await prisma.staffSchedule.createMany({
    data: [
      {
        staffId: staff1.id,
        date: today,
        startTime: new Date(today.setHours(8, 0, 0, 0)),
        endTime: new Date(today.setHours(17, 0, 0, 0)),
        status: 'AVAILABLE',
        breakStart: new Date(today.setHours(12, 0, 0, 0)),
        breakEnd: new Date(today.setHours(13, 0, 0, 0)),
      },
      {
        staffId: staff2.id,
        date: today,
        startTime: new Date(today.setHours(9, 0, 0, 0)),
        endTime: new Date(today.setHours(18, 0, 0, 0)),
        status: 'AVAILABLE',
        breakStart: new Date(today.setHours(13, 0, 0, 0)),
        breakEnd: new Date(today.setHours(14, 0, 0, 0)),
      },
      {
        staffId: staff1.id,
        date: tomorrow,
        startTime: new Date(tomorrow.setHours(8, 0, 0, 0)),
        endTime: new Date(tomorrow.setHours(17, 0, 0, 0)),
        status: 'AVAILABLE',
      },
    ],
  });

  // ============================================
  // 19. CREATE AUDIT LOGS
  // ============================================
  console.log('📋 Creating audit logs...');

  await prisma.auditLog.createMany({
    data: [
      {
        userId: adminUser.id,
        action: 'CREATE',
        entityType: 'Service',
        entityId: oilChange.id,
        changes: {
          name: 'Oil Change',
          basePrice: 49.99,
        },
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0',
      },
      {
        userId: customer1User.id,
        action: 'CREATE',
        entityType: 'Appointment',
        entityId: appointment1.id,
        changes: {
          appointmentNumber: 'APT-2025-0001',
          status: 'PENDING',
        },
        ipAddress: '192.168.1.101',
        userAgent: 'TownCarApp/1.0.0',
      },
    ],
  });

  console.log('✅ Database seeding completed successfully!');
  console.log('');
  console.log('📊 Summary:');
  console.log('   - 7 Users (1 Admin, 1 Manager, 2 Staff, 3 Customers)');
  console.log('   - 5 Vehicle Makes');
  console.log('   - 5 Vehicle Models');
  console.log('   - 3 Vehicles');
  console.log('   - 6 Services');
  console.log('   - 1 Service Package');
  console.log('   - 3 Appointments');
  console.log('   - 1 Payment');
  console.log('   - 1 Review');
  console.log('   - 4 Inventory Items');
  console.log('   - Multiple supporting records');
  console.log('');
  console.log('🔐 Login Credentials:');
  console.log('   Admin: admin@towncar.com / Password123!');
  console.log('   Manager: manager@towncar.com / Password123!');
  console.log('   Staff: mechanic1@towncar.com / Password123!');
  console.log('   Customer: john.doe@email.com / Password123!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
