const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken, requireUser, requireAdmin } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// Get all reports (admin only)
router.get('/admin/all', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [reports] = await connection.execute(`
      SELECT r.*, 
             u.username as reporter_username, u.email as reporter_email,
             p.title as program_title, p.org_id,
             org.org_name, org.username as org_username
      FROM reports r
      JOIN users u ON r.user_id = u.id
      JOIN programs p ON r.program_id = p.id
      JOIN users org ON p.org_id = org.id
      ORDER BY r.created_at DESC
    `);
    connection.release();

    res.json({ reports });
  } catch (error) {
    console.error('Get all reports error:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// Get user's reports
router.get('/my-reports', [authenticateToken, requireUser], async (req, res) => {
  try {
    const userId = req.user.id;
    
    const connection = await pool.getConnection();
    const [reports] = await connection.execute(`
      SELECT r.*, p.title as program_title, p.org_id,
             org.org_name, org.username as org_username
      FROM reports r
      JOIN programs p ON r.program_id = p.id
      JOIN users org ON p.org_id = org.id
      WHERE r.user_id = ?
      ORDER BY r.created_at DESC
    `, [userId]);
    connection.release();

    res.json({ reports });
  } catch (error) {
    console.error('Get user reports error:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// Get report by ID
router.get('/:id', [authenticateToken, requireUser], async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const connection = await pool.getConnection();
    const [reports] = await connection.execute(`
      SELECT r.*, 
             u.username as reporter_username, u.email as reporter_email,
             p.title as program_title, p.org_id,
             org.org_name, org.username as org_username
      FROM reports r
      JOIN users u ON r.user_id = u.id
      JOIN programs p ON r.program_id = p.id
      JOIN users org ON p.org_id = org.id
      WHERE r.id = ?
    `, [id]);
    connection.release();

    if (reports.length === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const report = reports[0];

    // Check access permissions
    if (userRole !== 'admin' && report.user_id !== userId && report.org_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ report });
  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

// Submit new report
router.post('/', [
  authenticateToken,
  requireUser,
  upload.single('file'),
  handleUploadError,
  body('program_id')
    .isInt()
    .withMessage('Valid program ID is required'),
  body('title')
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .isLength({ min: 20 })
    .withMessage('Description must be at least 20 characters long'),
  body('severity')
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Severity must be low, medium, high, or critical')
], async (req, res) => {
  try {
    console.log('Submit report request received:', {
      body: req.body,
      user: req.user,
      file: req.file,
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

    const { program_id, title, description, severity } = req.body;
    const userId = req.user.id;
    const filePath = req.file ? req.file.filename : null;

    console.log('Creating report with data:', {
      userId,
      program_id,
      title,
      description: description.substring(0, 50) + '...',
      severity,
      filePath
    });

    const connection = await pool.getConnection();

    // Check if program exists and is active
    const [programs] = await connection.execute(
      'SELECT id, status FROM programs WHERE id = ?',
      [program_id]
    );

    if (programs.length === 0) {
      connection.release();
      console.error('Program not found:', program_id);
      return res.status(404).json({ error: 'Program not found' });
    }

    if (programs[0].status !== 'active') {
      connection.release();
      console.error('Program is not active:', { program_id, status: programs[0].status });
      return res.status(400).json({ error: 'Program is not active' });
    }

    // Insert report
    const [result] = await connection.execute(`
      INSERT INTO reports (user_id, program_id, title, description, severity, file_path)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [userId, program_id, title, description, severity, filePath]);

    connection.release();

    console.log('Report created successfully with ID:', result.insertId);

    res.status(201).json({
      message: 'Report submitted successfully',
      report: {
        id: result.insertId,
        user_id: userId,
        program_id,
        title,
        description,
        severity,
        file_path: filePath,
        status: 'pending'
      }
    });

  } catch (error) {
    console.error('Submit report error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      sqlMessage: error.sqlMessage,
      sqlState: error.sqlState
    });
    
    res.status(500).json({ 
      error: 'Failed to submit report',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Database error'
    });
  }
});

// Update report status (admin only)
router.put('/:id/status', [
  authenticateToken,
  requireAdmin,
  body('status')
    .isIn(['pending', 'accepted', 'resolved', 'rejected'])
    .withMessage('Status must be pending, accepted, resolved, or rejected')
], async (req, res) => {
  try {
    console.log('Update report status request received:', {
      reportId: req.params.id,
      status: req.body.status,
      user: req.user
    });

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array() 
      });
    }

    const { id } = req.params;
    const { status } = req.body;

    const connection = await pool.getConnection();

    // Check if report exists
    const [reports] = await connection.execute(
      'SELECT id FROM reports WHERE id = ?',
      [id]
    );

    if (reports.length === 0) {
      connection.release();
      console.error('Report not found:', id);
      return res.status(404).json({ error: 'Report not found' });
    }

    await connection.execute(
      'UPDATE reports SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );

    connection.release();

    console.log('Report status updated successfully:', { reportId: id, status });

    res.json({ message: 'Report status updated successfully' });

  } catch (error) {
    console.error('Update report status error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      sqlMessage: error.sqlMessage,
      sqlState: error.sqlState
    });
    
    res.status(500).json({ 
      error: 'Failed to update report status',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Database error'
    });
  }
});

// Update report severity (admin only)
router.put('/:id/severity', [
  authenticateToken,
  requireAdmin,
  body('severity')
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Severity must be low, medium, high, or critical')
], async (req, res) => {
  try {
    console.log('Update report severity request received:', {
      reportId: req.params.id,
      severity: req.body.severity,
      user: req.user
    });

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array() 
      });
    }

    const { id } = req.params;
    const { severity } = req.body;

    const connection = await pool.getConnection();

    // Check if report exists
    const [reports] = await connection.execute(
      'SELECT id FROM reports WHERE id = ?',
      [id]
    );

    if (reports.length === 0) {
      connection.release();
      console.error('Report not found:', id);
      return res.status(404).json({ error: 'Report not found' });
    }

    await connection.execute(
      'UPDATE reports SET severity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [severity, id]
    );

    connection.release();

    console.log('Report severity updated successfully:', { reportId: id, severity });

    res.json({ message: 'Report severity updated successfully' });

  } catch (error) {
    console.error('Update report severity error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      sqlMessage: error.sqlMessage,
      sqlState: error.sqlState
    });
    
    res.status(500).json({ 
      error: 'Failed to update report severity',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Database error'
    });
  }
});

// Get reports by program (organization can view reports for their programs)
router.get('/program/:programId', [authenticateToken, requireUser], async (req, res) => {
  try {
    const { programId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const connection = await pool.getConnection();

    // Check if user has access to this program's reports
    let query = `
      SELECT r.*, u.username as reporter_username, u.email as reporter_email
      FROM reports r
      JOIN users u ON r.user_id = u.id
      WHERE r.program_id = ?
    `;
    let params = [programId];

    if (userRole !== 'admin') {
      // Check if user owns the program (organization) or is the reporter
      query += ' AND (p.org_id = ? OR r.user_id = ?)';
      params.push(userId, userId);
    }

    query += ' ORDER BY r.created_at DESC';

    const [reports] = await connection.execute(query, params);
    connection.release();

    res.json({ reports });
  } catch (error) {
    console.error('Get program reports error:', error);
    res.status(500).json({ error: 'Failed to fetch program reports' });
  }
});

module.exports = router; 