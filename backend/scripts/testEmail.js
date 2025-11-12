require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });
const { sendVerificationEmail, sendPasswordResetEmail } = require('../utils/email');

async function testEmail() {
  const testEmail = process.argv[2] || 'your-email@example.com';
  
  console.log('🧪 Testing email functionality...\n');
  
  // Test verification email
  console.log('1. Testing verification email...');
  try {
    const testToken = 'test-verification-token-12345';
    await sendVerificationEmail(testEmail, testToken);
    console.log('✅ Verification email sent successfully!\n');
  } catch (error) {
    console.error('❌ Verification email failed:', error.message);
    console.error('   Make sure EMAIL_HOST, EMAIL_USER, and EMAIL_PASS are set in .env\n');
  }
  
  // Test password reset email
  console.log('2. Testing password reset email...');
  try {
    const testToken = 'test-reset-token-12345';
    await sendPasswordResetEmail(testEmail, testToken);
    console.log('✅ Password reset email sent successfully!\n');
  } catch (error) {
    console.error('❌ Password reset email failed:', error.message);
    console.error('   Make sure EMAIL_HOST, EMAIL_USER, and EMAIL_PASS are set in .env\n');
  }
  
  console.log('📧 Check your inbox (and spam folder) for test emails.');
  console.log('💡 If emails are not received, check EMAIL_SETUP.md for troubleshooting.');
}

testEmail().catch(console.error);

