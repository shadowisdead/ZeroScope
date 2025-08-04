const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken, requireAdmin, requireUser } = require('../middleware/auth');

const router = express.Router();

// Get all rewards (admin only)
router.get('/admin/all', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rewards] = await connection.execute(`
      SELECT r.*, 
             rep.title as report_title, rep.user_id,
             u.username as reporter_username, u.email as reporter_email,
             p.title as program_title
      FROM rewards r
      JOIN reports rep ON r.report_id = rep.id
      JOIN users u ON rep.user_id = u.id
      JOIN programs p ON rep.program_id = p.id
      ORDER BY r.created_at DESC
    `);
    connection.release();

    res.json({ rewards });
  } catch (error) {
    console.error('Get all rewards error:', error);
    res.status(500).json({ error: 'Failed to fetch rewards' });
  }
});

// Get user's rewards
router.get('/my-rewards', [authenticateToken, requireUser], async (req, res) => {
  try {
    const userId = req.user.id;
    
    const connection = await pool.getConnection();
    const [rewards] = await connection.execute(`
      SELECT r.*, 
             rep.title as report_title,
             p.title as program_title
      FROM rewards r
      JOIN reports rep ON r.report_id = rep.id
      JOIN programs p ON rep.program_id = p.id
      WHERE rep.user_id = ?
      ORDER BY r.created_at DESC
    `, [userId]);
    connection.release();

    res.json({ rewards });
  } catch (error) {
    console.error('Get user rewards error:', error);
    res.status(500).json({ error: 'Failed to fetch rewards' });
  }
});

// Get reward by ID
router.get('/:id', [authenticateToken, requireUser], async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const connection = await pool.getConnection();
    const [rewards] = await connection.execute(`
      SELECT r.*, 
             rep.title as report_title, rep.user_id,
             u.username as reporter_username,
             p.title as program_title
      FROM rewards r
      JOIN reports rep ON r.report_id = rep.id
      JOIN users u ON rep.user_id = u.id
      JOIN programs p ON rep.program_id = p.id
      WHERE r.id = ?
    `, [id]);
    connection.release();

    if (rewards.length === 0) {
      return res.status(404).json({ error: 'Reward not found' });
    }

    const reward = rewards[0];

    // Check access permissions
    if (userRole !== 'admin' && reward.user_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ reward });
  } catch (error) {
    console.error('Get reward error:', error);
    res.status(500).json({ error: 'Failed to fetch reward' });
  }
});

// Create new reward (admin only)
router.post('/', [
  authenticateToken,
  requireAdmin,
  body('report_id')
    .isInt()
    .withMessage('Valid report ID is required'),
  body('reward_type')
    .isIn(['cash', 'swag', 'points', 'other'])
    .withMessage('Reward type must be cash, swag, points, or other'),
  body('amount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Amount must be a positive number'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters')
], async (req, res) => {
  try {
    console.log('Create reward request received:', {
      body: req.body,
      user: req.user,
      headers: req.headers
    });

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array() 
      });
    }

    const { report_id, reward_type, amount, description } = req.body;

    console.log('Creating reward with data:', {
      report_id,
      reward_type,
      amount,
      description: description ? description.substring(0, 50) + '...' : null
    });

    const connection = await pool.getConnection();

    // Check if report exists and is accepted
    const [reports] = await connection.execute(
      'SELECT id, status FROM reports WHERE id = ?',
      [report_id]
    );

    if (reports.length === 0) {
      connection.release();
      console.error('Report not found:', report_id);
      return res.status(404).json({ error: 'Report not found' });
    }

    if (reports[0].status !== 'accepted') {
      connection.release();
      console.error('Report is not accepted:', { report_id, status: reports[0].status });
      return res.status(400).json({ error: 'Can only assign rewards to accepted reports' });
    }

    // Check if reward already exists for this report
    const [existingRewards] = await connection.execute(
      'SELECT id FROM rewards WHERE report_id = ?',
      [report_id]
    );

    if (existingRewards.length > 0) {
      connection.release();
      console.error('Reward already exists for report:', report_id);
      return res.status(400).json({ error: 'Reward already exists for this report' });
    }

    // Insert reward
    const [result] = await connection.execute(`
      INSERT INTO rewards (report_id, reward_type, amount, description)
      VALUES (?, ?, ?, ?)
    `, [report_id, reward_type, amount || null, description || null]);

    connection.release();

    console.log('Reward created successfully with ID:', result.insertId);

    res.status(201).json({
      message: 'Reward assigned successfully',
      reward: {
        id: result.insertId,
        report_id,
        reward_type,
        amount,
        description,
        status: 'pending'
      }
    });

  } catch (error) {
    console.error('Create reward error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      sqlMessage: error.sqlMessage,
      sqlState: error.sqlState
    });
    
    res.status(500).json({ 
      error: 'Failed to assign reward',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Database error'
    });
  }
});

// Update reward status (admin only)
router.put('/:id/status', [
  authenticateToken,
  requireAdmin,
  body('status')
    .isIn(['pending', 'paid', 'cancelled'])
    .withMessage('Status must be pending, paid, or cancelled')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { status } = req.body;

    const connection = await pool.getConnection();

    // Check if reward exists
    const [rewards] = await connection.execute(
      'SELECT id FROM rewards WHERE id = ?',
      [id]
    );

    if (rewards.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Reward not found' });
    }

    await connection.execute(
      'UPDATE rewards SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );

    connection.release();

    res.json({ message: 'Reward status updated successfully' });

  } catch (error) {
    console.error('Update reward status error:', error);
    res.status(500).json({ error: 'Failed to update reward status' });
  }
});

// Update reward details (admin only)
router.put('/:id', [
  authenticateToken,
  requireAdmin,
  body('reward_type')
    .optional()
    .isIn(['cash', 'swag', 'points', 'other'])
    .withMessage('Reward type must be cash, swag, points, or other'),
  body('amount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Amount must be a positive number'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updates = req.body;

    const connection = await pool.getConnection();

    // Check if reward exists
    const [rewards] = await connection.execute(
      'SELECT id FROM rewards WHERE id = ?',
      [id]
    );

    if (rewards.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Reward not found' });
    }

    // Build update query
    const updateFields = [];
    const updateValues = [];
    
    Object.keys(updates).forEach(key => {
      if (['reward_type', 'amount', 'description'].includes(key)) {
        updateFields.push(`${key} = ?`);
        updateValues.push(updates[key]);
      }
    });

    if (updateFields.length === 0) {
      connection.release();
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    updateValues.push(id);

    await connection.execute(`
      UPDATE rewards 
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, updateValues);

    connection.release();

    res.json({ message: 'Reward updated successfully' });

  } catch (error) {
    console.error('Update reward error:', error);
    res.status(500).json({ error: 'Failed to update reward' });
  }
});

// Get rewards by report
router.get('/report/:reportId', [authenticateToken, requireUser], async (req, res) => {
  try {
    const { reportId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const connection = await pool.getConnection();

    // Check if user has access to this report
    const [reports] = await connection.execute(`
      SELECT r.user_id, p.org_id
      FROM reports r
      JOIN programs p ON r.program_id = p.id
      WHERE r.id = ?
    `, [reportId]);

    if (reports.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Report not found' });
    }

    const report = reports[0];

    // Check access permissions
    if (userRole !== 'admin' && report.user_id !== userId && report.org_id !== userId) {
      connection.release();
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get rewards for the report
    const [rewards] = await connection.execute(`
      SELECT * FROM rewards WHERE report_id = ? ORDER BY created_at DESC
    `, [reportId]);

    connection.release();

    res.json({ rewards });
  } catch (error) {
    console.error('Get report rewards error:', error);
    res.status(500).json({ error: 'Failed to fetch report rewards' });
  }
});

module.exports = router; 