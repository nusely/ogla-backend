const express = require('express');
const { supabase } = require('../config/supabase');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const router = express.Router();

/**
 * GET /api/users
 * Get all users (admin only)
 */
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { role, isActive, search, page = 1, limit = 50 } = req.query;

    let query = supabase
      .from('users')
      .select('*', { count: 'exact' });

    // Filters
    if (role) {
      query = query.eq('role', role);
    }
    if (isActive !== undefined) {
      query = query.eq('is_active', isActive === 'true');
    }
    if (search) {
      query = query.or(`email.ilike.%${search}%,first_name.ilike.%${search}%,last_name.ilike.%${search}%,company_name.ilike.%${search}%`);
    }

    // Pagination
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    // Order by created_at desc
    query = query.order('created_at', { ascending: false });

    const { data: users, error, count } = await query;

    if (error) {
      console.error('Users fetch error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch users'
      });
    }

    // Format users (exclude password_hash)
    const formattedUsers = users.map(user => ({
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone || null,
      companyName: user.company_name || null,
      companyType: user.company_type || null,
      companyRole: user.company_role || null,
      role: user.role,
      isActive: user.is_active,
      emailVerified: user.is_verified,
      isVerified: user.is_verified,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      lastLoginAt: user.last_login_at || null
    }));

    res.json({
      success: true,
      data: {
        users: formattedUsers,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count || 0,
          pages: Math.ceil((count || 0) / limit)
        }
      }
    });
  } catch (error) {
    console.error('Users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
});

/**
 * POST /api/users
 * Create new user (admin only)
 */
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { email, password, firstName, lastName, companyName, role, isActive, isVerified } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email.toLowerCase())
      .single();

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    const userData = {
      id: uuidv4(),
      email: email.toLowerCase(),
      password_hash: passwordHash,
      first_name: firstName || null,
      last_name: lastName || null,
      company_name: companyName || null,
      role: role || 'customer',
      is_active: isActive !== false,
      is_verified: isVerified === true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data: user, error } = await supabase
      .from('users')
      .insert(userData)
      .select('id, email, first_name, last_name, role, is_active, is_verified')
      .single();

    if (error) {
      console.error('User creation error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create user'
      });
    }

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create user'
    });
  }
});

/**
 * PUT /api/users/:id
 * Update user (admin only)
 */
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { email, password, firstName, lastName, phone, companyName, companyType, companyRole, role, isActive, isVerified } = req.body;

    // Get existing user
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !existingUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const updateData = {
      updated_at: new Date().toISOString()
    };

    if (email && email !== existingUser.email) {
      // Check if new email already exists
      const { data: emailExists } = await supabase
        .from('users')
        .select('id')
        .eq('email', email.toLowerCase())
        .neq('id', id)
        .single();

      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists'
        });
      }
      updateData.email = email.toLowerCase();
    }

    if (password) {
      updateData.password_hash = await bcrypt.hash(password, 12);
    }
    if (firstName !== undefined) updateData.first_name = firstName;
    if (lastName !== undefined) updateData.last_name = lastName;
    if (phone !== undefined) updateData.phone = phone;
    if (companyName !== undefined) updateData.company_name = companyName;
    if (companyType !== undefined) updateData.company_type = companyType;
    if (companyRole !== undefined) updateData.company_role = companyRole;
    if (role !== undefined) updateData.role = role;
    if (isActive !== undefined) updateData.is_active = isActive;
    if (isVerified !== undefined) updateData.is_verified = isVerified;

    const { data: user, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      console.error('User update error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update user'
      });
    }

    // Format user response
    const formattedUser = {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone || null,
      companyName: user.company_name || null,
      companyType: user.company_type || null,
      companyRole: user.company_role || null,
      role: user.role,
      isActive: user.is_active,
      emailVerified: user.is_verified,
      isVerified: user.is_verified,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      lastLoginAt: user.last_login_at || null
    };

    res.json({
      success: true,
      message: 'User updated successfully',
      data: formattedUser
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user'
    });
  }
});

/**
 * DELETE /api/users/:id
 * Soft delete user (admin only)
 */
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Don't allow deleting yourself
    if (id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    // Soft delete by setting is_active to false
    const { error } = await supabase
      .from('users')
      .update({
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      console.error('User deletion error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to delete user'
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
});

/**
 * POST /api/users/bulk/delete
 * Bulk delete users (admin only)
 */
router.post('/bulk/delete', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { userIds } = req.body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'User IDs are required'
      });
    }

    // Don't allow deleting yourself
    if (userIds.includes(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    const { error } = await supabase
      .from('users')
      .update({
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .in('id', userIds);

    if (error) {
      console.error('Bulk delete error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to delete users'
      });
    }

    res.json({
      success: true,
      message: `${userIds.length} user(s) deleted successfully`
    });
  } catch (error) {
    console.error('Bulk delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete users'
    });
  }
});

/**
 * POST /api/users/bulk/update-status
 * Bulk update user status (admin only)
 */
router.post('/bulk/update-status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { userIds, status } = req.body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'User IDs are required'
      });
    }

    if (status === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const { error } = await supabase
      .from('users')
      .update({
        is_active: status === 1 || status === true,
        updated_at: new Date().toISOString()
      })
      .in('id', userIds);

    if (error) {
      console.error('Bulk update status error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update user status'
      });
    }

    res.json({
      success: true,
      message: `${userIds.length} user(s) status updated successfully`
    });
  } catch (error) {
    console.error('Bulk update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user status'
    });
  }
});

/**
 * GET /api/users/export/csv
 * Export users to CSV (admin only)
 */
router.get('/export/csv', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('email, first_name, last_name, company_name, role, is_active, is_verified, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to export users'
      });
    }

    // Generate CSV
    const csvHeader = 'Email,First Name,Last Name,Company Name,Role,Active,Verified,Created At\n';
    const csvRows = users.map(user => {
      return [
        user.email || '',
        user.first_name || '',
        user.last_name || '',
        user.company_name || '',
        user.role || '',
        user.is_active ? 'Yes' : 'No',
        user.is_verified ? 'Yes' : 'No',
        new Date(user.created_at).toLocaleDateString()
      ].join(',');
    }).join('\n');

    const csv = csvHeader + csvRows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=users-export.csv');
    res.send(csv);
  } catch (error) {
    console.error('Export users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export users'
    });
  }
});

/**
 * PATCH /api/users/:id/restore
 * Restore soft-deleted user (admin only)
 */
router.patch('/:id/restore', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('users')
      .update({
        is_active: true,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      console.error('Restore user error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to restore user'
      });
    }

    res.json({
      success: true,
      message: 'User restored successfully'
    });
  } catch (error) {
    console.error('Restore user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to restore user'
    });
  }
});

module.exports = router;

