/**
 * Script to update user data in Supabase
 * Usage: node scripts/updateUserData.js <email> <phone> <companyType> <companyRole>
 * Example: node scripts/updateUserData.js cimonstechnologies@gmail.com "+233123456789" "Technology" "Owner/CEO"
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });
const { supabase } = require('../config/supabase');

async function updateUserData(email, phone, companyType, companyRole) {
  try {
    console.log(`\n🔍 Looking up user: ${email}`);
    
    // Find user by email
    const { data: user, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase())
      .single();

    if (fetchError || !user) {
      console.error('❌ User not found:', fetchError?.message || 'User does not exist');
      return;
    }

    console.log('✅ User found:', {
      id: user.id,
      name: `${user.first_name} ${user.last_name}`,
      email: user.email,
      currentPhone: user.phone || '(empty)',
      currentCompanyType: user.company_type || '(empty)',
      currentCompanyRole: user.company_role || '(empty)'
    });

    // Prepare update data
    const updateData = {
      updated_at: new Date().toISOString()
    };

    if (phone) {
      updateData.phone = phone.trim();
      console.log(`📞 Updating phone: ${phone.trim()}`);
    }
    if (companyType) {
      updateData.company_type = companyType.trim();
      console.log(`🏢 Updating company type: ${companyType.trim()}`);
    }
    if (companyRole) {
      updateData.company_role = companyRole.trim();
      console.log(`👤 Updating company role: ${companyRole.trim()}`);
    }

    // Update user
    const { data: updatedUser, error: updateError } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', user.id)
      .select()
      .single();

    if (updateError) {
      console.error('❌ Update error:', updateError.message);
      return;
    }

    console.log('\n✅ User updated successfully!');
    console.log('Updated data:', {
      phone: updatedUser.phone || '(empty)',
      companyType: updatedUser.company_type || '(empty)',
      companyRole: updatedUser.company_role || '(empty)'
    });
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Get command line arguments
const args = process.argv.slice(2);

if (args.length < 1) {
  console.log('Usage: node scripts/updateUserData.js <email> [phone] [companyType] [companyRole]');
  console.log('Example: node scripts/updateUserData.js cimonstechnologies@gmail.com "+233123456789" "Technology" "Owner/CEO"');
  process.exit(1);
}

const [email, phone, companyType, companyRole] = args;

updateUserData(email, phone, companyType, companyRole)
  .then(() => {
    console.log('\n✨ Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });

