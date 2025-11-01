/**
 * Test SendGrid Integration
 */

require('dotenv').config();
const sendGridClient = require('../../src/integrations/sendgrid/sendgrid');
const emailTemplates = require('../../src/integrations/sendgrid/emailTemplates');

async function testSendGrid() {
  console.log('🧪 Testing SendGrid Integration...\n');

  try {
    console.log('Test 1: Checking SendGrid initialization...');

    if (sendGridClient.isInitialized()) {
      console.log('✅ SendGrid initialized successfully');
      console.log('   From:', process.env.SENDGRID_FROM_EMAIL);

      // Test email template generation
      console.log('\nTest 2: Testing email template generation...');
      const testUser = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
      };

      const welcomeEmail = emailTemplates.welcomeEmail(testUser);
      console.log('✅ Welcome email template generated');
      console.log('   Subject:', welcomeEmail.subject);

      console.log('\n⚠️  Note: To test actual email sending, run:');
      console.log('   node scripts/test-integrations/test-sendgrid-send.js your@email.com');
    } else {
      console.log('⚠️  SendGrid not initialized (API key not configured)');
    }

    console.log('\n✨ SendGrid tests completed!');
  } catch (error) {
    console.error('❌ SendGrid test failed:', error.message);
    process.exit(1);
  }
}

testSendGrid();
