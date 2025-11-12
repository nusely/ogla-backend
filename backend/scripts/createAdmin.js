const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const bcrypt = require('bcryptjs');
const { createClient } = require('@supabase/supabase-js');

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    throw new Error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing in .env file');
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  const email = 'admin@oglasheabutter.com';
  const password = '#Cimon$1234321';

  // Check if admin already exists
  const { data: existing, error: existingError } = await supabase
    .from('users')
    .select('id')
    .eq('email', email)
    .maybeSingle();

  if (existingError) {
    throw existingError;
  }

  if (existing) {
    console.log(`Admin already exists (id: ${existing.id})`);
    console.log('Updating password...');
    
    const hashedPassword = await bcrypt.hash(password, 12);
    const { error: updateError } = await supabase
      .from('users')
      .update({
        password_hash: hashedPassword,
        is_active: true,
        is_verified: true,
        role: 'admin',
        updated_at: new Date().toISOString()
      })
      .eq('id', existing.id);

    if (updateError) {
      throw updateError;
    }

    console.log('Admin password updated successfully!');
    return;
  }

  // Create new admin
  const hashedPassword = await bcrypt.hash(password, 12);
  const { v4: uuidv4 } = require('uuid');

  const payload = {
    id: uuidv4(),
    first_name: 'Admin',
    last_name: 'User',
    email: email,
    phone: '+233 54 152 8841',
    password_hash: hashedPassword,
    company_name: 'Ogla Shea Butter',
    company_type: 'Manufacturing',
    company_role: 'Owner/CEO',
    role: 'admin',
    is_active: true,
    is_verified: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const { data, error } = await supabase
    .from('users')
    .insert(payload)
    .select()
    .maybeSingle();

  if (error) {
    throw error;
  }

  console.log('Admin created successfully!');
  console.log('Email:', email);
  console.log('Password:', password);
  console.log('User ID:', data.id);
}

main().catch((error) => {
  console.error('Failed to create admin:', error);
  process.exit(1);
});

