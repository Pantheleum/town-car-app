/**
 * Test All Integrations
 */

require('dotenv').config();
const integrationConfig = require('../../src/config/integrations');

async function testAllIntegrations() {
  console.log('🧪 Testing All Integrations...\n');
  console.log('═'.repeat(60));

  // Display configuration status
  console.log('\n📋 Integration Configuration Status:\n');

  const healthStatus = integrationConfig.getHealthStatus();

  for (const [service, status] of Object.entries(healthStatus)) {
    const icon = status.enabled && status.configured ? '✅' : '⚠️';
    const statusText = status.enabled && status.configured ? 'Enabled & Configured' :
                       status.enabled ? 'Enabled (Not Configured)' : 'Disabled';
    console.log(`${icon} ${service.toUpperCase()}: ${statusText}`);
  }

  console.log('\n' + '═'.repeat(60));

  // Test each integration
  const tests = [
    { name: 'Stripe', file: './test-stripe.js' },
    { name: 'Firebase', file: './test-firebase.js' },
    { name: 'Twilio', file: './test-twilio.js' },
    { name: 'SendGrid', file: './test-sendgrid.js' },
  ];

  console.log('\n🚀 Running Integration Tests...\n');

  for (const test of tests) {
    try {
      console.log(`\n${'─'.repeat(60)}`);
      console.log(`Testing ${test.name}...`);
      console.log('─'.repeat(60));
      await require(test.file);
    } catch (error) {
      console.error(`❌ ${test.name} test failed:`, error.message);
    }
  }

  console.log('\n' + '═'.repeat(60));
  console.log('\n✨ All integration tests completed!\n');

  // Summary
  console.log('📊 Summary:');
  console.log(`   - Enabled Services: ${integrationConfig.getEnabledIntegrations().length}`);
  console.log(`   - Disabled Services: ${integrationConfig.getDisabledIntegrations().length}`);

  const enabled = integrationConfig.getEnabledIntegrations();
  if (enabled.length > 0) {
    console.log(`   - Active: ${enabled.join(', ')}`);
  }

  console.log('\n💡 Tip: Configure missing services in .env file');
  console.log('   See .env.example for required variables\n');
}

// Run tests
testAllIntegrations().catch(error => {
  console.error('Test suite failed:', error);
  process.exit(1);
});
