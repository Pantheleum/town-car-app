const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding production database...');
  console.log('');

  // Create admin user
  console.log('Creating admin user...');
  const adminPassword = await bcrypt.hash(process.env.ADMIN_DEFAULT_PASSWORD || 'ChangeMe123!', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@towncar.com' },
    update: {},
    create: {
      email: 'admin@towncar.com',
      phone: '+1234567890',
      password: adminPassword,
      firstName: 'System',
      lastName: 'Administrator',
      role: 'ADMIN',
      isActive: true,
      emailVerified: true,
      phoneVerified: true,
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create service categories
  console.log('');
  console.log('Creating service categories...');

  const serviceCategories = [
    {
      name: 'Airport Transfer',
      description: 'Professional airport pickup and drop-off services',
      isActive: true,
    },
    {
      name: 'Hourly Charter',
      description: 'Book a vehicle by the hour for multiple stops',
      isActive: true,
    },
    {
      name: 'Point to Point',
      description: 'Direct transportation from one location to another',
      isActive: true,
    },
    {
      name: 'Corporate Events',
      description: 'Executive transportation for corporate events',
      isActive: true,
    },
    {
      name: 'Special Occasions',
      description: 'Premium service for weddings, proms, and special events',
      isActive: true,
    },
  ];

  for (const category of serviceCategories) {
    const created = await prisma.serviceCategory.upsert({
      where: { name: category.name },
      update: {},
      create: category,
    });
    console.log('✅ Service category created:', created.name);
  }

  // Create vehicle types
  console.log('');
  console.log('Creating vehicle types...');

  const vehicleTypes = [
    {
      name: 'Sedan',
      description: 'Luxury sedan for up to 3 passengers',
      capacity: 3,
      luggageCapacity: 2,
      baseRate: 75.00,
      perMileRate: 2.50,
      perMinuteRate: 0.75,
      isActive: true,
    },
    {
      name: 'SUV',
      description: 'Luxury SUV for up to 6 passengers',
      capacity: 6,
      luggageCapacity: 4,
      baseRate: 100.00,
      perMileRate: 3.00,
      perMinuteRate: 1.00,
      isActive: true,
    },
    {
      name: 'Van',
      description: 'Luxury van for up to 10 passengers',
      capacity: 10,
      luggageCapacity: 8,
      baseRate: 150.00,
      perMileRate: 3.50,
      perMinuteRate: 1.25,
      isActive: true,
    },
    {
      name: 'Stretch Limousine',
      description: 'Premium stretch limousine for special occasions',
      capacity: 8,
      luggageCapacity: 3,
      baseRate: 200.00,
      perMileRate: 4.00,
      perMinuteRate: 1.50,
      isActive: true,
    },
  ];

  for (const type of vehicleTypes) {
    const created = await prisma.vehicleType.upsert({
      where: { name: type.name },
      update: {},
      create: type,
    });
    console.log('✅ Vehicle type created:', created.name);
  }

  // Create system settings
  console.log('');
  console.log('Creating system settings...');

  const settings = [
    {
      key: 'COMPANY_NAME',
      value: 'Town Car',
      category: 'GENERAL',
      description: 'Company name',
    },
    {
      key: 'SUPPORT_EMAIL',
      value: 'support@towncar.com',
      category: 'GENERAL',
      description: 'Support email address',
    },
    {
      key: 'SUPPORT_PHONE',
      value: '+1-800-TOWNCAR',
      category: 'GENERAL',
      description: 'Support phone number',
    },
    {
      key: 'BOOKING_ADVANCE_HOURS',
      value: '2',
      category: 'BOOKING',
      description: 'Minimum hours in advance for booking',
    },
    {
      key: 'CANCELLATION_HOURS',
      value: '24',
      category: 'BOOKING',
      description: 'Hours before pickup for free cancellation',
    },
    {
      key: 'CANCELLATION_FEE_PERCENTAGE',
      value: '50',
      category: 'BOOKING',
      description: 'Cancellation fee percentage after deadline',
    },
    {
      key: 'SERVICE_FEE_PERCENTAGE',
      value: '15',
      category: 'PRICING',
      description: 'Service fee percentage',
    },
    {
      key: 'SURGE_MULTIPLIER',
      value: '1.0',
      category: 'PRICING',
      description: 'Current surge pricing multiplier',
    },
    {
      key: 'DRIVER_COMMISSION_PERCENTAGE',
      value: '70',
      category: 'PRICING',
      description: 'Driver commission percentage',
    },
    {
      key: 'TAX_PERCENTAGE',
      value: '8.5',
      category: 'PRICING',
      description: 'Tax percentage',
    },
    {
      key: 'GRATUITY_PERCENTAGE',
      value: '20',
      category: 'PRICING',
      description: 'Default gratuity percentage',
    },
  ];

  for (const setting of settings) {
    const created = await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
    console.log('✅ System setting created:', created.key);
  }

  // Create sample promotion (disabled by default)
  console.log('');
  console.log('Creating sample promotion...');

  const promotion = await prisma.promotion.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10',
      description: 'Welcome promotion - 10% off first ride',
      discountType: 'PERCENTAGE',
      discountValue: 10.00,
      maxDiscountAmount: 25.00,
      minimumOrderAmount: 50.00,
      maxUsagePerUser: 1,
      maxTotalUsage: 1000,
      startDate: new Date(),
      endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
      isActive: false, // Disabled by default, activate when ready
    },
  });
  console.log('✅ Sample promotion created:', promotion.code);

  console.log('');
  console.log('✅ Production seeding complete!');
  console.log('');
  console.log('⚠️  IMPORTANT SECURITY NOTES:');
  console.log('  1. Change admin password immediately after first login');
  console.log('  2. Activate promotions only when ready to go live');
  console.log('  3. Review and adjust pricing based on market research');
  console.log('  4. Update support contact information');
  console.log('');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
