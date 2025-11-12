const express = require('express');
const { supabase } = require('../config/supabase');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/reviews
 * Get all reviews (admin only for now, can be public later)
 */
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Reviews table doesn't exist yet, return empty array
    res.json({
      success: true,
      data: {
        reviews: []
      }
    });
  } catch (error) {
    console.error('Reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reviews'
    });
  }
});

module.exports = router;

