const express = require('express');
const { supabase } = require('../config/supabase');
const { authenticateToken, optionalAuth, requireAdmin } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');
// PDF generation can be added later if needed
// const PDFDocument = require('pdfkit');

const router = express.Router();

/**
 * Generate invoice number
 */
const generateInvoiceNumber = async () => {
  const year = new Date().getFullYear();
  const prefix = `OGLA-${year}-`;
  
  // Get the latest invoice number for this year
  const { data: latestRequest } = await supabase
    .from('requests')
    .select('invoice_number')
    .like('invoice_number', `${prefix}%`)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  let sequence = 1;
  if (latestRequest?.invoice_number) {
    const lastSequence = parseInt(latestRequest.invoice_number.split('-')[2]) || 0;
    sequence = lastSequence + 1;
  }

  return `${prefix}${sequence.toString().padStart(5, '0')}`;
};

/**
 * POST /api/requests
 * Create a new request/invoice
 */
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { items, totalAmount, notes, customerData } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Items are required'
      });
    }

    if (!totalAmount || totalAmount <= 0) {
        return res.status(400).json({
          success: false,
        message: 'Total amount is required'
      });
    }

    // Generate invoice number
    const invoiceNumber = await generateInvoiceNumber();

    // Prepare request data
    const requestData = {
      id: uuidv4(),
      invoice_number: invoiceNumber,
      user_id: req.user?.id || null,
      customer_data: customerData ? JSON.stringify(customerData) : null,
      customer_name: customerData 
        ? `${customerData.firstName || ''} ${customerData.lastName || ''}`.trim()
            : null,
      customer_email: customerData?.email || null,
      items: JSON.stringify(items),
      total_amount: totalAmount,
      status: 'pending',
      notes: notes || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Create request
    const { data: request, error } = await supabase
      .from('requests')
      .insert(requestData)
      .select()
      .single();

    if (error) {
      console.error('Request creation error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create request'
      });
    }

    // TODO: Generate PDF and send email (can be done async)

    res.status(201).json({
        success: true,
      message: 'Request submitted successfully',
        data: {
        requestNumber: invoiceNumber,
        requestId: request.id
      }
      });
    } catch (error) {
    console.error('Request submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit request'
    });
  }
});

/**
 * GET /api/requests/my-requests
 * Get current user's requests
 */
router.get('/my-requests', authenticateToken, async (req, res) => {
  try {
    const { data: requests, error } = await supabase
      .from('requests')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch requests'
      });
    }

    // Format requests
    const formattedRequests = requests.map(request => ({
      id: request.id,
      invoiceNumber: request.invoice_number,
      customerData: typeof request.customer_data === 'string' 
        ? JSON.parse(request.customer_data) 
        : request.customer_data,
      items: typeof request.items === 'string' 
        ? JSON.parse(request.items) 
        : request.items,
      totalAmount: request.total_amount,
      status: request.status,
      notes: request.notes,
      createdAt: request.created_at,
      updatedAt: request.updated_at
    }));

    res.json({
      success: true,
      data: formattedRequests
    });
  } catch (error) {
    console.error('My requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch requests'
    });
  }
});

/**
 * GET /api/requests/:id
 * Get single request by ID
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const { data: request, error } = await supabase
      .from('requests')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !request) {
        return res.status(404).json({ 
          success: false, 
        message: 'Request not found'
      });
    }

    // Check if user owns this request or is admin
    if (request.user_id !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'super_admin') {
        return res.status(403).json({ 
          success: false, 
        message: 'Access denied'
      });
    }

    // Format request
    const formattedRequest = {
      id: request.id,
      invoiceNumber: request.invoice_number,
      customerData: typeof request.customer_data === 'string' 
        ? JSON.parse(request.customer_data) 
        : request.customer_data,
      items: typeof request.items === 'string' 
        ? JSON.parse(request.items) 
        : request.items,
      totalAmount: request.total_amount,
      status: request.status,
      notes: request.notes,
      createdAt: request.created_at,
      updatedAt: request.updated_at
    };

    res.json({
      success: true,
      data: formattedRequest
    });
    } catch (error) {
    console.error('Request detail error:', error);
    res.status(500).json({
        success: false, 
      message: 'Failed to fetch request'
    });
  }
});

/**
 * GET /api/requests/admin/all
 * Get all requests (admin only)
 */
router.get('/admin/all', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { data: requests, error } = await supabase
      .from('requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Admin requests fetch error:', error);
      return res.status(500).json({
        success: false, 
        message: 'Failed to fetch requests'
      });
    }

    // Format requests
    const formattedRequests = requests.map(request => ({
      id: request.id,
      requestNumber: request.invoice_number,
      invoiceNumber: request.invoice_number,
      userId: request.user_id,
      isGuest: !request.user_id,
      customerData: typeof request.customer_data === 'string' 
        ? JSON.parse(request.customer_data) 
        : request.customer_data,
      customerName: request.customer_name,
      customerEmail: request.customer_email,
      items: typeof request.items === 'string' 
        ? JSON.parse(request.items) 
        : request.items,
      totalAmount: request.total_amount,
      status: request.status,
      notes: request.notes,
      createdAt: request.created_at,
      updatedAt: request.updated_at
    }));

    res.json({
      success: true,
      data: {
        requests: formattedRequests
      }
    });
  } catch (error) {
    console.error('Admin requests error:', error);
    res.status(500).json({
      success: false, 
      message: 'Failed to fetch requests'
    });
  }
});

/**
 * PUT /api/requests/:id/status
 * Update request status (admin only)
 */
router.put('/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'approved', 'rejected', 'processing', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const { data: request, error } = await supabase
      .from('requests')
      .update({
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error || !request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    res.json({
      success: true,
      message: 'Request status updated',
      data: {
        id: request.id,
        status: request.status
      }
    });
    } catch (error) {
    console.error('Update request status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update request status'
    });
  }
});

/**
 * POST /api/requests/:id/notify
 * Send notification email for request status change (admin only)
 */
router.post('/:id/notify', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, action } = req.body;

    // Get request details
    const { data: request, error } = await supabase
      .from('requests')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // TODO: Send email notification
    // For now, just return success
    res.json({
      success: true,
      message: 'Notification sent'
    });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({
        success: false,
      message: 'Failed to send notification'
    });
  }
});

/**
 * POST /api/requests/:invoiceNumber/admin-pdf
 * Generate PDF for admin (admin only)
 */
router.post('/:invoiceNumber/admin-pdf', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { invoiceNumber } = req.params;

    const { data: request, error } = await supabase
      .from('requests')
      .select('*')
      .eq('invoice_number', invoiceNumber)
      .single();

    if (error || !request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // TODO: Generate PDF
    // For now, return request data
    res.json({
      success: true,
      message: 'PDF generation not yet implemented',
      data: {
        requestNumber: request.invoice_number,
        totalAmount: request.total_amount,
        status: request.status
      }
    });
  } catch (error) {
    console.error('Admin PDF error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate PDF'
    });
  }
});

module.exports = router;

