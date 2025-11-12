const express = require('express');
const { supabase } = require('../config/supabase');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

/**
 * GET /api/brand-featured-products
 * Get all brand featured products
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { data: featuredProducts, error } = await supabase
      .from('brand_featured_products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Brand featured products fetch error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch featured products'
      });
    }

    // Format featured products
    const formattedProducts = featuredProducts.map(fp => ({
      id: fp.id,
      brandId: fp.brand_id,
      productId: fp.product_id,
      displayOrder: fp.display_order,
      createdAt: fp.created_at
    }));

    res.json({
      success: true,
      data: {
        featuredProducts: formattedProducts
      }
    });
  } catch (error) {
    console.error('Brand featured products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured products'
    });
  }
});

/**
 * GET /api/brand-featured-products/available-products/:brandId
 * Get available products for a brand (admin only)
 */
router.get('/available-products/:brandId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { brandId } = req.params;

    // Get all products for this brand
    const { data: products, error } = await supabase
      .from('products')
      .select('id, name, slug, images, pricing')
      .eq('brand_id', brandId)
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error) {
      console.error('Available products fetch error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch available products'
      });
    }

    // Get already featured products for this brand
    const { data: featuredProducts } = await supabase
      .from('brand_featured_products')
      .select('product_id')
      .eq('brand_id', brandId);

    const featuredProductIds = featuredProducts?.map(fp => fp.product_id) || [];

    // Format products
    const formattedProducts = products.map(product => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      images: typeof product.images === 'string' ? JSON.parse(product.images) : product.images,
      pricing: typeof product.pricing === 'string' ? JSON.parse(product.pricing) : product.pricing,
      isFeatured: featuredProductIds.includes(product.id)
    }));

    res.json({
      success: true,
      data: {
        products: formattedProducts
      }
    });
  } catch (error) {
    console.error('Available products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available products'
    });
  }
});

/**
 * POST /api/brand-featured-products
 * Add product to brand featured products (admin only)
 */
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { brandId, productId, displayOrder } = req.body;

    if (!brandId || !productId) {
      return res.status(400).json({
        success: false,
        message: 'Brand ID and Product ID are required'
      });
    }

    // Check if already featured
    const { data: existing } = await supabase
      .from('brand_featured_products')
      .select('id')
      .eq('brand_id', brandId)
      .eq('product_id', productId)
      .single();

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Product is already featured for this brand'
      });
    }

    const featuredProductData = {
      id: uuidv4(),
      brand_id: brandId,
      product_id: productId,
      display_order: displayOrder || 0,
      created_at: new Date().toISOString()
    };

    const { data: featuredProduct, error } = await supabase
      .from('brand_featured_products')
      .insert(featuredProductData)
      .select()
      .single();

    if (error) {
      console.error('Add featured product error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to add featured product'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Product added to featured products',
      data: {
        id: featuredProduct.id,
        brandId: featuredProduct.brand_id,
        productId: featuredProduct.product_id
      }
    });
  } catch (error) {
    console.error('Add featured product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add featured product'
    });
  }
});

/**
 * PUT /api/brand-featured-products/:id
 * Update featured product (admin only)
 */
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { displayOrder } = req.body;

    const updateData = {};

    if (displayOrder !== undefined) {
      updateData.display_order = displayOrder;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    const { data: featuredProduct, error } = await supabase
      .from('brand_featured_products')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !featuredProduct) {
      return res.status(404).json({
        success: false,
        message: 'Featured product not found'
      });
    }

    res.json({
      success: true,
      message: 'Featured product updated successfully',
      data: {
        id: featuredProduct.id,
        displayOrder: featuredProduct.display_order
      }
    });
  } catch (error) {
    console.error('Update featured product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update featured product'
    });
  }
});

/**
 * DELETE /api/brand-featured-products/:id
 * Remove product from featured products (admin only)
 */
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if featured product exists
    const { data: featuredProduct, error: fetchError } = await supabase
      .from('brand_featured_products')
      .select('id')
      .eq('id', id)
      .single();

    if (fetchError || !featuredProduct) {
      return res.status(404).json({
        success: false,
        message: 'Featured product not found'
      });
    }

    // Delete featured product
    const { error } = await supabase
      .from('brand_featured_products')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Remove featured product error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to remove featured product'
      });
    }

    res.json({
      success: true,
      message: 'Product removed from featured products'
    });
  } catch (error) {
    console.error('Remove featured product error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove featured product'
    });
  }
});

module.exports = router;

