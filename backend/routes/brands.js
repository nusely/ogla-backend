const express = require('express');
const { supabase } = require('../config/supabase');
const { optionalAuth, authenticateToken, requireAdmin } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// Helper function to generate slug
const generateSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * GET /api/brands
 * Get all brands
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { data: brands, error } = await supabase
      .from('brands')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Brands fetch error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch brands'
      });
    }

    // Format brands for frontend
    const formattedBrands = brands.map(brand => ({
      _id: brand.id,
      id: brand.id,
      name: brand.name,
      slug: brand.slug,
      description: brand.description,
      logo: brand.logo,
      bannerImage: brand.banner_image,
      brandColors: brand.brand_colors,
      designStyle: brand.design_style,
      isActive: brand.is_active,
      createdAt: brand.created_at
    }));

    res.json({
      success: true,
      data: formattedBrands
    });
  } catch (error) {
    console.error('Brands error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch brands'
    });
  }
});

/**
 * GET /api/brands/:slug
 * Get single brand by slug
 */
router.get('/:slug', optionalAuth, async (req, res) => {
  try {
    const { slug } = req.params;

    const { data: brand, error } = await supabase
      .from('brands')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (error || !brand) {
      return res.status(404).json({
        success: false,
        message: 'Brand not found'
      });
    }

    // Format brand
    const formattedBrand = {
      _id: brand.id,
      id: brand.id,
      name: brand.name,
      slug: brand.slug,
      description: brand.description,
      logo: brand.logo,
      bannerImage: brand.banner_image,
      brandColors: brand.brand_colors,
      designStyle: brand.design_style,
      isActive: brand.is_active,
      createdAt: brand.created_at
    };

    res.json({
      success: true,
      data: formattedBrand
    });
  } catch (error) {
    console.error('Brand detail error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch brand'
    });
  }
});

/**
 * GET /api/brands/admin/all
 * Get all brands including inactive (admin only)
 */
router.get('/admin/all', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { data: brands, error } = await supabase
      .from('brands')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Admin brands fetch error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch brands'
      });
    }

    // Format brands for frontend
    const formattedBrands = brands.map(brand => ({
      _id: brand.id,
      id: brand.id,
      name: brand.name,
      slug: brand.slug,
      description: brand.description,
      logo: brand.logo,
      bannerImage: brand.banner_image,
      brandColors: brand.brand_colors,
      designStyle: brand.design_style,
      isActive: brand.is_active,
      createdAt: brand.created_at
    }));

    res.json({
      success: true,
      data: {
        brands: formattedBrands
      }
    });
  } catch (error) {
    console.error('Admin brands error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch brands'
    });
  }
});

/**
 * POST /api/brands
 * Create new brand (admin only)
 */
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, description, logo, bannerImage, brandColors, designStyle, isActive } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Brand name is required'
      });
    }

    const slug = generateSlug(name);

    // Check if slug already exists
    const { data: existingBrand } = await supabase
      .from('brands')
      .select('id')
      .eq('slug', slug)
      .single();

    if (existingBrand) {
      return res.status(400).json({
        success: false,
        message: 'Brand with this name already exists'
      });
    }

    const brandData = {
      id: uuidv4(),
      name,
      slug,
      description: description || null,
      logo: logo || null,
      banner_image: bannerImage || null,
      brand_colors: brandColors ? JSON.stringify(brandColors) : null,
      design_style: designStyle || null,
      is_active: isActive !== false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data: brand, error } = await supabase
      .from('brands')
      .insert(brandData)
      .select()
      .single();

    if (error) {
      console.error('Brand creation error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create brand'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Brand created successfully',
      data: {
        id: brand.id,
        name: brand.name,
        slug: brand.slug
      }
    });
  } catch (error) {
    console.error('Create brand error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create brand'
    });
  }
});

/**
 * PUT /api/brands/:id
 * Update brand (admin only)
 */
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, logo, bannerImage, brandColors, designStyle, isActive } = req.body;

    // Get existing brand
    const { data: existingBrand, error: fetchError } = await supabase
      .from('brands')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !existingBrand) {
      return res.status(404).json({
        success: false,
        message: 'Brand not found'
      });
    }

    // Generate new slug if name changed
    let slug = existingBrand.slug;
    if (name && name !== existingBrand.name) {
      slug = generateSlug(name);
      
      // Check if new slug already exists
      const { data: slugExists } = await supabase
        .from('brands')
        .select('id')
        .eq('slug', slug)
        .neq('id', id)
        .single();

      if (slugExists) {
        return res.status(400).json({
          success: false,
          message: 'Brand with this name already exists'
        });
      }
    }

    const updateData = {
      updated_at: new Date().toISOString()
    };

    if (name) updateData.name = name;
    if (slug !== existingBrand.slug) updateData.slug = slug;
    if (description !== undefined) updateData.description = description;
    if (logo !== undefined) updateData.logo = logo;
    if (bannerImage !== undefined) updateData.banner_image = bannerImage;
    if (brandColors !== undefined) updateData.brand_colors = typeof brandColors === 'string' ? brandColors : JSON.stringify(brandColors);
    if (designStyle !== undefined) updateData.design_style = designStyle;
    if (isActive !== undefined) updateData.is_active = isActive;

    const { data: brand, error } = await supabase
      .from('brands')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Brand update error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update brand'
      });
    }

    res.json({
      success: true,
      message: 'Brand updated successfully',
      data: {
        id: brand.id,
        name: brand.name,
        slug: brand.slug
      }
    });
  } catch (error) {
    console.error('Update brand error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update brand'
    });
  }
});

/**
 * DELETE /api/brands/:id
 * Delete brand (admin only)
 */
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if brand exists
    const { data: brand, error: fetchError } = await supabase
      .from('brands')
      .select('id')
      .eq('id', id)
      .single();

    if (fetchError || !brand) {
      return res.status(404).json({
        success: false,
        message: 'Brand not found'
      });
    }

    // Check if brand has products
    const { data: products } = await supabase
      .from('products')
      .select('id')
      .eq('brand_id', id)
      .limit(1);

    if (products && products.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete brand with existing products'
      });
    }

    // Delete brand
    const { error } = await supabase
      .from('brands')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Brand deletion error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to delete brand'
      });
    }

    res.json({
      success: true,
      message: 'Brand deleted successfully'
    });
  } catch (error) {
    console.error('Delete brand error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete brand'
    });
  }
});

module.exports = router;

