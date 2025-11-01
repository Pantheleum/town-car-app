/**
 * Test Stripe Integration
 */

require('dotenv').config();
const stripeService = require('../../src/integrations/stripe/stripeService');

async function testStripe() {
  console.log('🧪 Testing Stripe Integration...\n');

  try {
    // Test 1: Create Payment Intent
    console.log('Test 1: Creating payment intent...');
    const paymentIntent = await stripeService.createPaymentIntent({
      amount: 99.99,
      currency: 'usd',
      userId: 'test-user-id',
      appointmentId: 'test-appointment-id',
      description: 'Test payment for oil change',
    });

    console.log('✅ Payment intent created:', {
      paymentIntentId: paymentIntent.paymentIntentId,
      amount: paymentIntent.amount,
      clientSecret: paymentIntent.clientSecret.substring(0, 20) + '...',
    });

    // Test 2: Retrieve Payment Intent
    console.log('\nTest 2: Retrieving payment intent...');
    const retrieved = await stripeService.retrievePaymentIntent(paymentIntent.paymentIntentId);
    console.log('✅ Payment intent retrieved:', {
      id: retrieved.id,
      status: retrieved.status,
      amount: retrieved.amount,
    });

    console.log('\n✨ All Stripe tests passed!');
  } catch (error) {
    console.error('❌ Stripe test failed:', error.message);
    process.exit(1);
  }
}

testStripe();
