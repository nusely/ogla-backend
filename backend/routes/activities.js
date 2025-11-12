const express = require('express');
const { supabase } = require('../config/supabase');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/activities
 * Get activity logs (admin only)
 */
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      entityType,
      action,
      userId,
      page = 1,
      limit = 20,
      days = 30
    } = req.query;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    let query = supabase
      .from('activities')
      .select('*', { count: 'exact' })
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    // Filters
    if (entityType) {
      query = query.eq('entity_type', entityType);
    }
    if (action) {
      query = query.eq('action', action);
    }
    if (userId) {
      query = query.eq('user_id', userId);
    }

    // Pagination
    const from = (page - 1) * limit;
    const to = from + parseInt(limit) - 1;
    query = query.range(from, to);

    // Order by created_at desc
    query = query.order('created_at', { ascending: false });

    const { data: activities, error, count } = await query;

    if (error) {
      // If table doesn't exist, return empty array
      if (error.code === 'PGRST205' || error.code === 'PGRST116' || error.message?.includes('does not exist') || error.message?.includes('Could not find the table')) {
        console.log('Activities table does not exist yet, returning empty array');
        return res.json({
          success: true,
          activities: [],
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: 0,
            pages: 0
          }
        });
      }
      console.error('Activities fetch error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch activities'
      });
    }

    // Get unique user IDs
    const userIds = [...new Set((activities || []).map(a => a.user_id).filter(Boolean))];
    
    // Fetch user details for all user IDs (with error handling)
    let userMap = {};
    if (userIds.length > 0) {
      try {
        const { data: users, error: userError } = await supabase
          .from('users')
          .select('id, email, first_name, last_name')
          .in('id', userIds);
        
        if (userError) {
          console.warn('Error fetching user details for activities:', userError);
          // Continue without user names - will show user IDs as fallback
        } else if (users) {
          users.forEach(user => {
            const displayName = user.first_name 
              ? `${user.first_name}${user.last_name ? ' ' + user.last_name : ''}`
              : user.email;
            userMap[user.id] = displayName;
          });
        }
      } catch (err) {
        console.warn('Exception fetching user details:', err);
        // Continue without user names
      }
    }

    // Format activities
    const formattedActivities = (activities || []).map(activity => {
      // Parse details if it's a string
      let details = activity.details;
      if (typeof details === 'string') {
        try {
          details = JSON.parse(details);
        } catch (e) {
          // Keep as string if parsing fails
        }
      }

      // Get user display name
      const userDisplayName = activity.user_id 
        ? (userMap[activity.user_id] || activity.user_id)
        : 'System';

      return {
        id: activity.id,
        entityType: activity.entity_type,
        entityId: activity.entity_id,
        action: activity.action,
        details: details || activity.details || '',
        userId: activity.user_id,
        user: userDisplayName,
        createdAt: activity.created_at
      };
    });

    res.json({
      success: true,
      activities: formattedActivities,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count || 0,
        pages: Math.ceil((count || 0) / limit)
      }
    });
  } catch (error) {
    console.error('Activities error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch activities'
    });
  }
});

/**
 * GET /api/activities/stats
 * Get activity statistics (admin only)
 */
router.get('/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { days = 30 } = req.query;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // Get activity counts by type
    const { data: activities, error } = await supabase
      .from('activities')
      .select('entity_type, action, created_at')
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    if (error) {
      console.error('Activity stats error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch activity statistics'
      });
    }

    // Calculate stats
    const stats = {
      total: activities.length,
      byEntityType: {},
      byAction: {},
      recent: activities.slice(0, 10).map(a => ({
        entityType: a.entity_type,
        action: a.action,
        createdAt: a.created_at
      }))
    };

    activities.forEach(activity => {
      // Count by entity type
      stats.byEntityType[activity.entity_type] = (stats.byEntityType[activity.entity_type] || 0) + 1;
      
      // Count by action
      stats.byAction[activity.action] = (stats.byAction[activity.action] || 0) + 1;
    });

    res.json({
      success: true,
      ...stats
    });
  } catch (error) {
    console.error('Activity stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch activity statistics'
    });
  }
});

/**
 * GET /api/activities/export/csv
 * Export activities to CSV (admin only)
 */
router.get('/export/csv', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { days = 30, entityType, action } = req.query;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    let query = supabase
      .from('activities')
      .select('*')
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString())
      .order('created_at', { ascending: false });

    if (entityType) {
      query = query.eq('entity_type', entityType);
    }
    if (action) {
      query = query.eq('action', action);
    }

    const { data: activities, error } = await query;

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to export activities'
      });
    }

    // Generate CSV
    const csvHeader = 'Entity Type,Entity ID,Action,Details,User ID,Created At\n';
    const csvRows = activities.map(activity => {
      return [
        activity.entity_type || '',
        activity.entity_id || '',
        activity.action || '',
        (activity.details || '').replace(/,/g, ';'), // Replace commas in details
        activity.user_id || '',
        new Date(activity.created_at).toISOString()
      ].join(',');
    }).join('\n');

    const csv = csvHeader + csvRows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=activities-export-${days}days.csv`);
    res.send(csv);
  } catch (error) {
    console.error('Export activities error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export activities'
    });
  }
});

module.exports = router;

