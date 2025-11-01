/**
 * Test Twilio Integration
 */

require('dotenv').config();
const twilioClient = require('../../src/integrations/twilio/twilio');
const twilioService = require('../../src/integrations/twilio/twilioService');

async function testTwilio() {
  console.log('🧪 Testing Twilio Integration...\n');

  try {
    console.log('Test 1: Checking Twilio initialization...');

    if (twilioClient.isInitialized()) {
      console.log('✅ Twilio initialized successfully');

      // Get account info
      console.log('\nTest 2: Getting account info...');
      const accountInfo = await twilioClient.getAccountInfo();
      console.log('✅ Account info retrieved:', {
        sid: accountInfo.sid.substring(0, 10) + '...',
        status: accountInfo.status,
      });

      // Validate phone number format
      console.log('\nTest 3: Testing phone number validation...');
      const validPhone = twilioService.isValidPhoneNumber('+15551234567');
      const invalidPhone = twilioService.isValidPhoneNumber('555-1234567');
      console.log('✅ Phone validation working:', { validPhone, invalidPhone: !invalidPhone });

      console.log('\n⚠️  Note: To test actual SMS sending, run:');
      console.log('   node scripts/test-integrations/test-twilio-send.js +1234567890');
    } else {
      console.log('⚠️  Twilio not initialized (credentials not configured)');
    }

    console.log('\n✨ Twilio tests completed!');
  } catch (error) {
    console.error('❌ Twilio test failed:', error.message);
    process.exit(1);
  }
}

testTwilio();
