require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });
const { createClient } = require('@supabase/supabase-js');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const supabaseUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  throw new Error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing in .env file');
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

async function seedDatabase() {
  console.log('🌱 Starting database seeding...\n');

  try {
    // 1. Seed Brands
    console.log('📦 Seeding brands...');
    const brands = [
      {
        id: uuidv4(),
        name: 'Ogla Natural',
        slug: 'ogla-natural',
        description: 'Premium natural shea butter products from Ghana',
        logo: 'https://res.cloudinary.com/dpznya3mz/image/upload/v1756651335/ogla/static/ogla_icon.webp/ogla_icon.png',
        banner_image: null,
        brand_colors: JSON.stringify({ primary: '#b5a033', secondary: '#857429' }),
        design_style: 'natural',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: uuidv4(),
        name: 'La Veeda',
        slug: 'la-veeda',
        description: 'Luxury skincare and beauty products',
        logo: null,
        banner_image: null,
        brand_colors: JSON.stringify({ primary: '#8B4513', secondary: '#D2691E' }),
        design_style: 'luxury',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: uuidv4(),
        name: 'AfriSmocks',
        slug: 'afrismocks',
        description: 'Authentic African textiles and clothing',
        logo: null,
        banner_image: null,
        brand_colors: JSON.stringify({ primary: '#FF6B35', secondary: '#F7931E' }),
        design_style: 'traditional',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: uuidv4(),
        name: 'Ogri Business',
        slug: 'ogri-business',
        description: 'Business and wholesale products',
        logo: null,
        banner_image: null,
        brand_colors: JSON.stringify({ primary: '#2C3E50', secondary: '#34495E' }),
        design_style: 'professional',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];

    // Check if brands already exist
    const { data: existingBrands } = await supabase.from('brands').select('slug');
    const existingSlugs = existingBrands?.map(b => b.slug) || [];
    const brandsToInsert = brands.filter(b => !existingSlugs.includes(b.slug));

    if (brandsToInsert.length > 0) {
      const { error } = await supabase.from('brands').insert(brandsToInsert);
      if (error) {
        console.error('Error seeding brands:', error);
      } else {
        console.log(`✅ Inserted ${brandsToInsert.length} brands`);
      }
    } else {
      console.log('✅ Brands already exist');
    }

    // Get brand IDs for products
    const { data: allBrands } = await supabase.from('brands').select('id, slug');
    const brandMap = {};
    allBrands?.forEach(b => { brandMap[b.slug] = b.id; });

    // 2. Seed Categories
    console.log('\n📁 Seeding categories...');
    const categories = [
      {
        id: uuidv4(),
        name: 'Skincare',
        slug: 'skincare',
        description: 'Natural skincare products',
        parent_id: null,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: uuidv4(),
        name: 'Hair Care',
        slug: 'hair-care',
        description: 'Hair care and treatment products',
        parent_id: null,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: uuidv4(),
        name: 'Body Care',
        slug: 'body-care',
        description: 'Body care and wellness products',
        parent_id: null,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: uuidv4(),
        name: 'Textiles',
        slug: 'textiles',
        description: 'African textiles and fabrics',
        parent_id: null,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];

    const { data: existingCategories } = await supabase.from('categories').select('slug');
    const existingCategorySlugs = existingCategories?.map(c => c.slug) || [];
    const categoriesToInsert = categories.filter(c => !existingCategorySlugs.includes(c.slug));

    if (categoriesToInsert.length > 0) {
      const { error } = await supabase.from('categories').insert(categoriesToInsert);
      if (error) {
        console.error('Error seeding categories:', error);
      } else {
        console.log(`✅ Inserted ${categoriesToInsert.length} categories`);
      }
    } else {
      console.log('✅ Categories already exist');
    }

    // Get category IDs for products
    const { data: allCategories } = await supabase.from('categories').select('id, slug');
    const categoryMap = {};
    allCategories?.forEach(c => { categoryMap[c.slug] = c.id; });

    // 3. Seed Products
    console.log('\n🛍️ Seeding products...');
    const products = [
      {
        id: uuidv4(),
        name: 'Unrefined Shea Butter 250ml',
        slug: 'unrefined-shea-butter-250ml',
        brand_id: brandMap['ogla-natural'],
        category_id: categoryMap['skincare'],
        description: 'Premium unrefined shea butter sourced directly from Ghana. Rich in vitamins A, E, and F, perfect for moisturizing dry skin, reducing inflammation, and promoting healthy skin.',
        short_description: 'Natural moisturizer for all skin types',
        images: JSON.stringify([
          'https://res.cloudinary.com/dpznya3mz/image/upload/v1756651314/ogla/products/sheabutter.jpg',
          'https://res.cloudinary.com/dpznya3mz/image/upload/v1756651314/ogla/products/sheabutter-2.jpg'
        ]),
        specifications: JSON.stringify({
          size: '250ml',
          weight: '250g',
          origin: 'Ghana',
          ingredients: '100% Pure Shea Butter'
        }),
        pricing: JSON.stringify({
          base: 25.00,
          bulk: {
            '10': 22.00,
            '50': 20.00,
            '100': 18.00
          }
        }),
        variants: JSON.stringify([]),
        stock_quantity: 150,
        featured: true,
        is_active: true,
        created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: uuidv4(),
        name: 'Virgin Coconut Oil 500ml',
        slug: 'virgin-coconut-oil-500ml',
        brand_id: brandMap['ogla-natural'],
        category_id: categoryMap['hair-care'],
        description: 'Cold-pressed virgin coconut oil perfect for hair and skin care. Rich in lauric acid and antioxidants.',
        short_description: 'Virgin coconut oil for natural care',
        images: JSON.stringify([
          'https://res.cloudinary.com/dpznya3mz/image/upload/v1756651314/ogla/products/coconutoil.jpg'
        ]),
        specifications: JSON.stringify({
          size: '500ml',
          weight: '500g',
          origin: 'Ghana',
          ingredients: '100% Pure Coconut Oil'
        }),
        pricing: JSON.stringify({
          base: 35.00,
          bulk: {
            '10': 32.00,
            '50': 30.00,
            '100': 28.00
          }
        }),
        variants: JSON.stringify([]),
        stock_quantity: 200,
        featured: false,
        is_active: true,
        created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: uuidv4(),
        name: 'Refined Shea Butter 1kg',
        slug: 'refined-shea-butter-1kg',
        brand_id: brandMap['ogla-natural'],
        category_id: categoryMap['skincare'],
        description: 'Refined shea butter with a neutral scent, perfect for cosmetic formulations and sensitive skin.',
        short_description: 'Refined shea butter for cosmetic use',
        images: JSON.stringify([]),
        specifications: JSON.stringify({
          size: '1kg',
          weight: '1000g',
          origin: 'Ghana'
        }),
        pricing: JSON.stringify({
          base: 85.00,
          bulk: {
            '10': 80.00,
            '50': 75.00,
            '100': 70.00
          }
        }),
        variants: JSON.stringify([]),
        stock_quantity: 80,
        featured: true,
        is_active: true,
        created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: uuidv4(),
        name: 'African Print Fabric - Ankara',
        slug: 'african-print-fabric-ankara',
        brand_id: brandMap['afrismocks'],
        category_id: categoryMap['textiles'],
        description: 'Authentic African print fabric (Ankara) perfect for traditional clothing and modern fashion designs.',
        short_description: 'Authentic African print fabric',
        images: JSON.stringify([]),
        specifications: JSON.stringify({
          size: '6 yards',
          material: 'Cotton',
          origin: 'Ghana'
        }),
        pricing: JSON.stringify({
          base: 45.00,
          bulk: {
            '10': 42.00,
            '50': 40.00,
            '100': 38.00
          }
        }),
        variants: JSON.stringify([
          {
            name: 'Pattern',
            options: ['Geometric', 'Floral', 'Abstract', 'Traditional']
          }
        ]),
        stock_quantity: 120,
        featured: false,
        is_active: true,
        created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: uuidv4(),
        name: 'Body Lotion with Shea Butter',
        slug: 'body-lotion-shea-butter',
        brand_id: brandMap['la-veeda'],
        category_id: categoryMap['body-care'],
        description: 'Luxurious body lotion enriched with shea butter and natural oils for deep hydration.',
        short_description: 'Hydrating body lotion with shea butter',
        images: JSON.stringify([]),
        specifications: JSON.stringify({
          size: '400ml',
          weight: '400g',
          origin: 'Ghana'
        }),
        pricing: JSON.stringify({
          base: 28.00,
          bulk: {
            '10': 25.00,
            '50': 23.00,
            '100': 20.00
          }
        }),
        variants: JSON.stringify([]),
        stock_quantity: 90,
        featured: false,
        is_active: true,
        created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString()
      }
    ];

    const { data: existingProducts } = await supabase.from('products').select('slug');
    const existingProductSlugs = existingProducts?.map(p => p.slug) || [];
    const productsToInsert = products.filter(p => !existingProductSlugs.includes(p.slug));

    if (productsToInsert.length > 0) {
      const { error } = await supabase.from('products').insert(productsToInsert);
      if (error) {
        console.error('Error seeding products:', error);
      } else {
        console.log(`✅ Inserted ${productsToInsert.length} products`);
      }
    } else {
      console.log('✅ Products already exist');
    }

    // 4. Seed Sample Users (Customers)
    console.log('\n👥 Seeding users...');
    const passwordHash = await bcrypt.hash('password123', 12);
    const users = [
      {
        id: uuidv4(),
        email: 'customer1@example.com',
        password_hash: passwordHash,
        first_name: 'John',
        last_name: 'Doe',
        company_name: 'Doe Trading Ltd',
        role: 'customer',
        is_active: true,
        is_verified: true,
        created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: uuidv4(),
        email: 'customer2@example.com',
        password_hash: passwordHash,
        first_name: 'Jane',
        last_name: 'Smith',
        company_name: 'Smith Enterprises',
        role: 'customer',
        is_active: true,
        is_verified: true,
        created_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: uuidv4(),
        email: 'customer3@example.com',
        password_hash: passwordHash,
        first_name: 'Michael',
        last_name: 'Johnson',
        company_name: 'Johnson & Co',
        role: 'customer',
        is_active: true,
        is_verified: false,
        created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString()
      }
    ];

    const { data: existingUsers } = await supabase.from('users').select('email').eq('role', 'customer');
    const existingEmails = existingUsers?.map(u => u.email) || [];
    const usersToInsert = users.filter(u => !existingEmails.includes(u.email));

    if (usersToInsert.length > 0) {
      const { error } = await supabase.from('users').insert(usersToInsert);
      if (error) {
        console.error('Error seeding users:', error);
      } else {
        console.log(`✅ Inserted ${usersToInsert.length} users`);
      }
    } else {
      console.log('✅ Users already exist');
    }

    // Get user IDs for requests
    const { data: allUsers } = await supabase.from('users').select('id, email').eq('role', 'customer');
    const userIds = allUsers?.map(u => u.id) || [];

    // 5. Seed Sample Requests
    console.log('\n📋 Seeding requests...');
    const { data: allProducts } = await supabase.from('products').select('id, name, pricing').limit(3);
    const productIds = allProducts?.map(p => p.id) || [];

    if (productIds.length > 0 && userIds.length > 0) {
      const requests = [
        {
          id: uuidv4(),
          invoice_number: `OGLA-${new Date().getFullYear()}-00001`,
          user_id: userIds[0],
          customer_data: JSON.stringify({
            firstName: 'John',
            lastName: 'Doe',
            email: 'customer1@example.com',
            phone: '+233 24 123 4567',
            company: 'Doe Trading Ltd'
          }),
          customer_name: 'John Doe',
          customer_email: 'customer1@example.com',
          items: JSON.stringify([
            {
              productId: productIds[0],
              name: allProducts[0]?.name || 'Product 1',
              quantity: 10,
              price: 25.00,
              total: 250.00
            }
          ]),
          total_amount: 250.00,
          status: 'pending',
          notes: 'Urgent order',
          created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: uuidv4(),
          invoice_number: `OGLA-${new Date().getFullYear()}-00002`,
          user_id: userIds[1],
          customer_data: JSON.stringify({
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'customer2@example.com',
            phone: '+233 24 234 5678',
            company: 'Smith Enterprises'
          }),
          customer_name: 'Jane Smith',
          customer_email: 'customer2@example.com',
          items: JSON.stringify([
            {
              productId: productIds[1],
              name: allProducts[1]?.name || 'Product 2',
              quantity: 25,
              price: 35.00,
              total: 875.00
            }
          ]),
          total_amount: 875.00,
          status: 'approved',
          notes: null,
          created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: uuidv4(),
          invoice_number: `OGLA-${new Date().getFullYear()}-00003`,
          user_id: null,
          customer_data: JSON.stringify({
            firstName: 'Guest',
            lastName: 'User',
            email: 'guest@example.com',
            phone: '+233 24 345 6789',
            company: 'Guest Company'
          }),
          customer_name: 'Guest User',
          customer_email: 'guest@example.com',
          items: JSON.stringify([
            {
              productId: productIds[2],
              name: allProducts[2]?.name || 'Product 3',
              quantity: 5,
              price: 85.00,
              total: 425.00
            }
          ]),
          total_amount: 425.00,
          status: 'processing',
          notes: 'Guest order',
          created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];

      const { data: existingRequests } = await supabase.from('requests').select('invoice_number');
      const existingInvoiceNumbers = existingRequests?.map(r => r.invoice_number) || [];
      const requestsToInsert = requests.filter(r => !existingInvoiceNumbers.includes(r.invoice_number));

      if (requestsToInsert.length > 0) {
        const { error } = await supabase.from('requests').insert(requestsToInsert);
        if (error) {
          console.error('Error seeding requests:', error);
        } else {
          console.log(`✅ Inserted ${requestsToInsert.length} requests`);
        }
      } else {
        console.log('✅ Requests already exist');
      }
    }

    // 6. Seed Activities
    console.log('\n📊 Seeding activities...');
    const activities = [
      {
        id: uuidv4(),
        user_id: userIds[0] || null,
        action: 'user_registered',
        entity_type: 'user',
        entity_id: userIds[0] || null,
        details: JSON.stringify({ email: 'customer1@example.com' }),
        created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: uuidv4(),
        user_id: userIds[0] || null,
        action: 'user_login',
        entity_type: 'user',
        entity_id: userIds[0] || null,
        details: JSON.stringify({}),
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: uuidv4(),
        user_id: null,
        action: 'product_created',
        entity_type: 'product',
        entity_id: productIds[0] || null,
        details: JSON.stringify({ name: 'Unrefined Shea Butter 250ml' }),
        created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: uuidv4(),
        user_id: userIds[0] || null,
        action: 'request_created',
        entity_type: 'request',
        entity_id: null,
        details: JSON.stringify({ invoiceNumber: `OGLA-${new Date().getFullYear()}-00001` }),
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    const { error: activitiesError } = await supabase.from('activities').insert(activities);
    if (activitiesError) {
      console.error('Error seeding activities:', activitiesError);
    } else {
      console.log(`✅ Inserted ${activities.length} activities`);
    }

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Brands: ${brands.length}`);
    console.log(`   - Categories: ${categories.length}`);
    console.log(`   - Products: ${products.length}`);
    console.log(`   - Users: ${users.length}`);
    console.log(`   - Requests: 3`);
    console.log(`   - Activities: ${activities.length}`);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();

