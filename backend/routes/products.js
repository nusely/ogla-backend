const express = require('express');
const { supabase } = require('../config/supabase');
const { authenticateToken, optionalAuth, requireAdmin } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

/**
 * GET /api/products
 * Get all products with filters
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      brand,
      category,
      featured,
      inStock,
      search,
      page = 1,
      limit = 20,
      sort = 'created_at',
      order = 'desc'
    } = req.query;

    let query = supabase
      .from('products')
      .select('*', { count: 'exact' });

    // Filters
    if (brand) {
      query = query.eq('brand_id', brand);
    }
    if (category) {
      query = query.eq('category_id', category);
    }
    if (featured === 'true') {
      query = query.eq('featured', true);
    }
    if (inStock === 'true') {
      query = query.gt('stock_quantity', 0);
    }
    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%,short_description.ilike.%${search}%`);
    }

    // Sorting
    query = query.order(sort, { ascending: order === 'asc' });

    // Pagination
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data: products, error, count } = await query;

    if (error) {
      console.error('Products fetch error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch products'
      });
    }

    // Format products for frontend
    const formattedProducts = products.map(product => ({
      _id: product.id,
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      shortDescription: product.short_description,
      brandId: product.brand_id,
      categoryId: product.category_id,
      price: product.pricing?.unit_price || product.pricing?.base || 0,
      pricing: product.pricing,
      images: product.images || [],
      stockQuantity: product.stock_quantity,
      featured: product.featured,
      isActive: product.is_active,
      specifications: product.specifications,
      variants: product.variants,
      createdAt: product.created_at
    }));

    res.json({
      success: true,
      data: formattedProducts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products'
    });
  }
});

/**
 * GET /api/products/:slug
 * Get single product by slug
 */
router.get('/:slug', optionalAuth, async (req, res) => {
  try {
    const { slug } = req.params;

    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (error || !product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Format product
    const formattedProduct = {
      _id: product.id,
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      shortDescription: product.short_description,
      brandId: product.brand_id,
      categoryId: product.category_id,
      price: product.pricing?.unit_price || product.pricing?.base || 0,
      pricing: product.pricing,
      images: product.images || [],
      stockQuantity: product.stock_quantity,
      featured: product.featured,
      isActive: product.is_active,
      specifications: product.specifications,
      variants: product.variants,
      createdAt: product.created_at
    };

    res.json({
      success: true,
      data: formattedProduct
    });
  } catch (error) {
    console.error('Product detail error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product'
    });
  }
});

/**
 * GET /api/products/featured/all
 * Get featured products
 */
router.get('/featured/all', optionalAuth, async (req, res) => {
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .eq('featured', true)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch featured products'
      });
    }

    const formattedProducts = products.map(product => ({
      _id: product.id,
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      shortDescription: product.short_description,
      brandId: product.brand_id,
      categoryId: product.category_id,
      price: product.pricing?.unit_price || product.pricing?.base || 0,
      pricing: product.pricing,
      images: product.images || [],
      stockQuantity: product.stock_quantity,
      featured: product.featured,
      isActive: product.is_active,
      specifications: product.specifications,
      variants: product.variants,
      createdAt: product.created_at
    }));

    res.json({
      success: true,
      data: formattedProducts
    });
  } catch (error) {
    console.error('Featured products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured products'
    });
  }
});

/**
 * POST /api/products
 * Create new product (admin only)
 */
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, description, shortDescription, brandId, categoryId, specifications, pricing, variants, isFeatured, isActive } = req.body;

    if (!name || !brandId || !categoryId) {
      return res.status(400).json({
        success: false,
        message: 'Name, brand, and category are required'
      });
    }

    // Generate slug from name
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    // Check if slug already exists
    const { data: existingProduct } = await supabase
      .from('products')
      .select('id')
      .eq('slug', slug)
      .single();

    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: 'Product with this name already exists'
      });
    }

    const productData = {
      id: uuidv4(),
      name,
      slug,
      description: description || null,
      short_description: shortDescription || null,
      brand_id: brandId,
      category_id: categoryId,
      specifications: specifications ? (typeof specifications === 'string' ? specifications : JSON.stringify(specifications)) : null,
      pricing: pricing ? (typeof pricing === 'string' ? pricing : JSON.stringify(pricing)) : null,
      variants: variants ? (typeof variants === 'string' ? variants : JSON.stringify(variants)) : null,
      images: JSON.stringify([]), // Will be updated with image uploads
      stock_quantity: 0,
      featured: isFeatured === true,
      is_active: isActive !== false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data: product, error } = await supabase
      .from('products')
      .insert(productData)
      .select()
      .single();

    if (error) {
      console.error('Product creation error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create product'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: {
        id: product.id,
        name: product.name,
        slug: product.slug
      }
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create product'
    });
  }
});

/**
 * PUT /api/products/:id
 * Update product (admin only)
 */
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, shortDescription, brandId, categoryId, specifications, pricing, variants, isFeatured, isActive } = req.body;

    // Get existing product
    const { data: existingProduct, error: fetchError } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !existingProduct) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Generate new slug if name changed
    let slug = existingProduct.slug;
    if (name && name !== existingProduct.name) {
      slug = name
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
      
      // Check if new slug already exists
      const { data: slugExists } = await supabase
        .from('products')
        .select('id')
        .eq('slug', slug)
        .neq('id', id)
        .single();

      if (slugExists) {
        return res.status(400).json({
          success: false,
          message: 'Product with this name already exists'
        });
      }
    }

    const updateData = {
      updated_at: new Date().toISOString()
    };

    if (name) updateData.name = name;
    if (slug !== existingProduct.slug) updateData.slug = slug;
    if (description !== undefined) updateData.description = description;
    if (shortDescription !== undefined) updateData.short_description = shortDescription;
    if (brandId !== undefined) updateData.brand_id = brandId;
    if (categoryId !== undefined) updateData.category_id = categoryId;
    if (specifications !== undefined) updateData.specifications = typeof specifications === 'string' ? specifications : JSON.stringify(specifications);
    if (pricing !== undefined) updateData.pricing = typeof pricing === 'string' ? pricing : JSON.stringify(pricing);
    if (variants !== undefined) updateData.variants = typeof variants === 'string' ? variants : JSON.stringify(variants);
    if (isFeatured !== undefined) updateData.featured = isFeatured;
    if (isActive !== undefined) updateData.is_active = isActive;

    const { data: product, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Product update error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update product'
      });
    }

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: {
        id: product.id,
        name: product.name,
        slug: product.slug
      }
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update product'
    });
  }
});

/**
 * DELETE /api/products/:id
 * Soft delete product (admin only)
 */
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Soft delete by setting is_active to false
    const { error } = await supabase
      .from('products')
      .update({
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      console.error('Product deletion error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to delete product'
      });
    }

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete product'
    });
  }
});

/**
 * POST /api/products/bulk/delete
 * Bulk delete products (admin only)
 */
router.post('/bulk/delete', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { productIds } = req.body;

    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Product IDs are required'
      });
    }

    const { error } = await supabase
      .from('products')
      .update({
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .in('id', productIds);

    if (error) {
      console.error('Bulk delete error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to delete products'
      });
    }

    res.json({
      success: true,
      message: `${productIds.length} product(s) deleted successfully`
    });
  } catch (error) {
    console.error('Bulk delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete products'
    });
  }
});

/**
 * POST /api/products/bulk/update-status
 * Bulk update product status (admin only)
 */
router.post('/bulk/update-status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { productIds, status } = req.body;

    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Product IDs are required'
      });
    }

    if (status === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const { error } = await supabase
      .from('products')
      .update({
        is_active: status === 1 || status === true,
        updated_at: new Date().toISOString()
      })
      .in('id', productIds);

    if (error) {
      console.error('Bulk update status error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update product status'
      });
    }

    res.json({
      success: true,
      message: `${productIds.length} product(s) status updated successfully`
    });
  } catch (error) {
    console.error('Bulk update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update product status'
    });
  }
});

/**
 * GET /api/products/export/csv
 * Export products to CSV (admin only)
 */
router.get('/export/csv', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('id, name, slug, description, short_description, brand_id, category_id, pricing, stock_quantity, featured, is_active, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to export products'
      });
    }

    // Generate CSV
    const csvHeader = 'ID,Name,Slug,Description,Short Description,Brand ID,Category ID,Price,Stock,Featured,Active,Created At\n';
    const csvRows = products.map(product => {
      const pricing = typeof product.pricing === 'string' ? JSON.parse(product.pricing) : product.pricing;
      const price = pricing?.base || pricing?.unit_price || 0;
      return [
        product.id || '',
        (product.name || '').replace(/,/g, ';'),
        product.slug || '',
        (product.description || '').replace(/,/g, ';'),
        (product.short_description || '').replace(/,/g, ';'),
        product.brand_id || '',
        product.category_id || '',
        price,
        product.stock_quantity || 0,
        product.featured ? 'Yes' : 'No',
        product.is_active ? 'Yes' : 'No',
        new Date(product.created_at).toLocaleDateString()
      ].join(',');
    }).join('\n');

    const csv = csvHeader + csvRows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=products-export.csv');
    res.send(csv);
  } catch (error) {
    console.error('Export products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export products'
    });
  }
});

module.exports = router;

