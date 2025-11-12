const express = require('express');
const { supabase } = require('../config/supabase');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// Helper function to generate slug
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * GET /api/stories/admin/all
 * Get all stories including inactive (admin only)
 */
router.get('/admin/all', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { data: stories, error } = await supabase
      .from('stories')
      .select('*')
      .order('created_at', { ascending: false });

    // If table doesn't exist, return empty array
    if (error) {
      // Check if it's a "table doesn't exist" error (PGRST205 or PGRST116)
      const isTableNotFound = 
        error.code === 'PGRST205' || 
        error.code === 'PGRST116' || 
        error.message?.includes('does not exist') || 
        error.message?.includes('Could not find the table') ||
        (error.message && error.message.includes('stories'));
      
      if (isTableNotFound) {
        console.log('✅ Stories table does not exist yet, returning empty array');
        return res.json({
          success: true,
          data: {
            stories: []
          }
        });
      }
      console.error('❌ Admin stories fetch error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch stories'
      });
    }

    // Format stories for frontend
    const formattedStories = (stories || []).map(story => ({
      id: story.id,
      title: story.title,
      slug: story.slug,
      content: story.content,
      excerpt: story.excerpt,
      featuredImage: story.featured_image,
      author: story.author,
      isActive: story.is_active,
      createdAt: story.created_at,
      updatedAt: story.updated_at
    }));

    res.json({
      success: true,
      data: {
        stories: formattedStories
      }
    });
  } catch (error) {
    console.error('Admin stories error:', error);
    // Return empty array instead of error if table doesn't exist
    if (error.code === 'PGRST205' || error.code === 'PGRST116' || error.message?.includes('does not exist') || error.message?.includes('Could not find the table')) {
      return res.json({
        success: true,
        data: {
          stories: []
        }
      });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stories'
    });
  }
});

/**
 * GET /api/stories
 * Get all active stories (public)
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { data: stories, error } = await supabase
      .from('stories')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch stories'
      });
    }

    const formattedStories = stories.map(story => ({
      id: story.id,
      title: story.title,
      slug: story.slug,
      content: story.content,
      excerpt: story.excerpt,
      featuredImage: story.featured_image,
      author: story.author,
      createdAt: story.created_at
    }));

    res.json({
      success: true,
      data: formattedStories
    });
  } catch (error) {
    console.error('Stories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stories'
    });
  }
});

/**
 * POST /api/stories
 * Create new story (admin only)
 */
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { title, content, excerpt, featuredImage, author, isActive } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required'
      });
    }

    const slug = generateSlug(title);

    // Check if slug already exists
    const { data: existingStory } = await supabase
      .from('stories')
      .select('id')
      .eq('slug', slug)
      .single();

    if (existingStory) {
      return res.status(400).json({
        success: false,
        message: 'Story with this title already exists'
      });
    }

    const storyData = {
      id: uuidv4(),
      title,
      slug,
      content,
      excerpt: excerpt || null,
      featured_image: featuredImage || null,
      author: author || 'Admin',
      is_active: isActive !== false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data: story, error } = await supabase
      .from('stories')
      .insert(storyData)
      .select()
      .single();

    if (error) {
      console.error('Story creation error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create story'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Story created successfully',
      data: {
        id: story.id,
        title: story.title,
        slug: story.slug
      }
    });
  } catch (error) {
    console.error('Create story error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create story'
    });
  }
});

/**
 * PUT /api/stories/:id
 * Update story (admin only)
 */
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, excerpt, featuredImage, author, isActive } = req.body;

    // Get existing story
    const { data: existingStory, error: fetchError } = await supabase
      .from('stories')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !existingStory) {
      return res.status(404).json({
        success: false,
        message: 'Story not found'
      });
    }

    // Generate new slug if title changed
    let slug = existingStory.slug;
    if (title && title !== existingStory.title) {
      slug = generateSlug(title);
      
      // Check if new slug already exists
      const { data: slugExists } = await supabase
        .from('stories')
        .select('id')
        .eq('slug', slug)
        .neq('id', id)
        .single();

      if (slugExists) {
        return res.status(400).json({
          success: false,
          message: 'Story with this title already exists'
        });
      }
    }

    const updateData = {
      updated_at: new Date().toISOString()
    };

    if (title) updateData.title = title;
    if (slug !== existingStory.slug) updateData.slug = slug;
    if (content !== undefined) updateData.content = content;
    if (excerpt !== undefined) updateData.excerpt = excerpt;
    if (featuredImage !== undefined) updateData.featured_image = featuredImage;
    if (author !== undefined) updateData.author = author;
    if (isActive !== undefined) updateData.is_active = isActive;

    const { data: story, error } = await supabase
      .from('stories')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Story update error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update story'
      });
    }

    res.json({
      success: true,
      message: 'Story updated successfully',
      data: {
        id: story.id,
        title: story.title,
        slug: story.slug
      }
    });
  } catch (error) {
    console.error('Update story error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update story'
    });
  }
});

/**
 * DELETE /api/stories/:id
 * Delete story (admin only)
 */
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if story exists
    const { data: story, error: fetchError } = await supabase
      .from('stories')
      .select('id')
      .eq('id', id)
      .single();

    if (fetchError || !story) {
      return res.status(404).json({
        success: false,
        message: 'Story not found'
      });
    }

    // Delete story
    const { error } = await supabase
      .from('stories')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Story deletion error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to delete story'
      });
    }

    res.json({
      success: true,
      message: 'Story deleted successfully'
    });
  } catch (error) {
    console.error('Delete story error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete story'
    });
  }
});

module.exports = router;

