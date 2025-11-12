const express = require('express');
const { supabase } = require('../config/supabase');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/dashboard/stats
 * Get dashboard statistics
 */
router.get('/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Get current date and date from 30 days ago
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgoISO = thirtyDaysAgo.toISOString();

    // Run all queries in parallel for better performance
    const [
      totalProductsRes,
      productsLastMonthRes,
      totalUsersRes,
      usersLastMonthRes,
      totalRequestsRes,
      requestsLastMonthRes
    ] = await Promise.allSettled([
      // Products - total count
      supabase
        .from('products')
        .select('*', { count: 'exact', head: true }),
      // Products - last month count
      supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', thirtyDaysAgoISO),
      // Users - total count (customers only)
      supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'customer'),
      // Users - last month count (customers only)
      supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'customer')
        .gte('created_at', thirtyDaysAgoISO),
      // Requests - total pending count
      supabase
        .from('requests')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending'),
      // Requests - last month pending count
      supabase
        .from('requests')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending')
        .gte('created_at', thirtyDaysAgoISO)
    ]);

    // Extract counts with error handling
    const totalProducts = (totalProductsRes.status === 'fulfilled' && !totalProductsRes.value.error) 
      ? (totalProductsRes.value.count || 0) 
      : 0;
    
    const productsLastMonth = (productsLastMonthRes.status === 'fulfilled' && !productsLastMonthRes.value.error) 
      ? (productsLastMonthRes.value.count || 0) 
      : 0;

    const totalUsers = (totalUsersRes.status === 'fulfilled' && !totalUsersRes.value.error) 
      ? (totalUsersRes.value.count || 0) 
      : 0;
    
    const usersLastMonth = (usersLastMonthRes.status === 'fulfilled' && !usersLastMonthRes.value.error) 
      ? (usersLastMonthRes.value.count || 0) 
      : 0;

    const totalRequests = (totalRequestsRes.status === 'fulfilled' && !totalRequestsRes.value.error) 
      ? (totalRequestsRes.value.count || 0) 
      : 0;
    
    const requestsLastMonth = (requestsLastMonthRes.status === 'fulfilled' && !requestsLastMonthRes.value.error) 
      ? (requestsLastMonthRes.value.count || 0) 
      : 0;

    // Calculate growth percentages
    const productsGrowth = totalProducts > 0 
      ? Math.round(((totalProducts - productsLastMonth) / totalProducts) * 100)
      : 0;

    const usersGrowth = totalUsers > 0
      ? Math.round(((totalUsers - usersLastMonth) / totalUsers) * 100)
      : 0;

    const requestsGrowth = totalRequests > 0
      ? Math.round(((totalRequests - requestsLastMonth) / totalRequests) * 100)
      : 0;

    res.json({
      success: true,
      data: {
        products: {
          total: totalProducts,
          growthPercent: productsGrowth
        },
        users: {
          total: totalUsers,
          growthPercent: usersGrowth
        },
        requests: {
          total: totalRequests,
          growthPercent: requestsGrowth
        }
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics'
    });
  }
});

module.exports = router;

