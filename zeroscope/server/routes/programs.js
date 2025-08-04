const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken, requireOrganization, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all active programs (public)
router.get('/', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [programs] = await connection.execute(`
      SELECT p.*, u.org_name, u.username as org_username
      FROM programs p
      JOIN users u ON p.org_id = u.id
      WHERE p.status = 'active'
      ORDER BY p.created_at DESC
    `);
    connection.release();

    res.json({ programs });
  } catch (error) {
    console.error('Get programs error:', error);
    res.status(500).json({ error: 'Failed to fetch programs' });
  }
});

// Get program by ID (public)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const connection = await pool.getConnection();
    const [programs] = await connection.execute(`
      SELECT p.*, u.org_name, u.username as org_username
      FROM programs p
      JOIN users u ON p.org_id = u.id
      WHERE p.id = ?
    `, [id]);
    connection.release();

    if (programs.length === 0) {
      return res.status(404).json({ error: 'Program not found' });
    }

    res.json({ program: programs[0] });
  } catch (error) {
    console.error('Get program error:', error);
    res.status(500).json({ error: 'Failed to fetch program' });
  }
});

// Create new program (organization only)
router.post('/', [
  authenticateToken,
  requireOrganization,
  body('title')
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .isLength({ min: 20 })
    .withMessage('Description must be at least 20 characters long'),
  body('scope')
    .isLength({ min: 10 })
    .withMessage('Scope must be at least 10 characters long'),
  body('rules')
    .isLength({ min: 10 })
    .withMessage('Rules must be at least 10 characters long')
], async (req, res) => {
  try {
    console.log('Create program request received:', {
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

    const { title, description, scope, rules } = req.body;
    const orgId = req.user.id;

    console.log('Creating program with data:', {
      orgId,
      title,
      description: description.substring(0, 50) + '...',
      scope: scope.substring(0, 50) + '...',
      rules: rules.substring(0, 50) + '...'
    });

    const connection = await pool.getConnection();
    
    // Verify organization exists
    const [orgCheck] = await connection.execute(
      'SELECT id, role FROM users WHERE id = ? AND role = ?',
      [orgId, 'organization']
    );

    if (orgCheck.length === 0) {
      connection.release();
      console.error('Organization not found or invalid role:', { orgId, userRole: req.user.role });
      return res.status(403).json({ error: 'Organization access required' });
    }

    const [result] = await connection.execute(`
      INSERT INTO programs (org_id, title, description, scope, rules)
      VALUES (?, ?, ?, ?, ?)
    `, [orgId, title, description, scope, rules]);
    
    connection.release();

    console.log('Program created successfully with ID:', result.insertId);

    res.status(201).json({
      message: 'Program created successfully',
      program: {
        id: result.insertId,
        org_id: orgId,
        title,
        description,
        scope,
        rules,
        status: 'active'
      }
    });

  } catch (error) {
    console.error('Create program error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      sqlMessage: error.sqlMessage,
      sqlState: error.sqlState
    });
    
    res.status(500).json({ 
      error: 'Failed to create program',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Database error'
    });
  }
});

// Get organization's programs
router.get('/org/my-programs', [authenticateToken, requireOrganization], async (req, res) => {
  try {
    const orgId = req.user.id;
    
    const connection = await pool.getConnection();
    const [programs] = await connection.execute(`
      SELECT * FROM programs WHERE org_id = ? ORDER BY created_at DESC
    `, [orgId]);
    connection.release();

    res.json({ programs });
  } catch (error) {
    console.error('Get org programs error:', error);
    res.status(500).json({ error: 'Failed to fetch organization programs' });
  }
});

// Update program (organization only)
router.put('/:id', [
  authenticateToken,
  requireOrganization,
  body('title')
    .optional()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .optional()
    .isLength({ min: 20 })
    .withMessage('Description must be at least 20 characters long'),
  body('scope')
    .optional()
    .isLength({ min: 10 })
    .withMessage('Scope must be at least 10 characters long'),
  body('rules')
    .optional()
    .isLength({ min: 10 })
    .withMessage('Rules must be at least 10 characters long'),
  body('status')
    .optional()
    .isIn(['active', 'inactive'])
    .withMessage('Status must be either active or inactive')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const orgId = req.user.id;
    const updates = req.body;

    const connection = await pool.getConnection();

    // Check if program belongs to organization
    const [programs] = await connection.execute(
      'SELECT id FROM programs WHERE id = ? AND org_id = ?',
      [id, orgId]
    );

    if (programs.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Program not found or access denied' });
    }

    // Build update query
    const updateFields = [];
    const updateValues = [];
    
    Object.keys(updates).forEach(key => {
      if (['title', 'description', 'scope', 'rules', 'status'].includes(key)) {
        updateFields.push(`${key} = ?`);
        updateValues.push(updates[key]);
      }
    });

    if (updateFields.length === 0) {
      connection.release();
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    updateValues.push(id, orgId);

    await connection.execute(`
      UPDATE programs 
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND org_id = ?
    `, updateValues);

    connection.release();

    res.json({ message: 'Program updated successfully' });

  } catch (error) {
    console.error('Update program error:', error);
    res.status(500).json({ error: 'Failed to update program' });
  }
});

// Delete program (organization only)
router.delete('/:id', [authenticateToken, requireOrganization], async (req, res) => {
  try {
    const { id } = req.params;
    const orgId = req.user.id;

    const connection = await pool.getConnection();

    // Check if program belongs to organization
    const [programs] = await connection.execute(
      'SELECT id FROM programs WHERE id = ? AND org_id = ?',
      [id, orgId]
    );

    if (programs.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Program not found or access denied' });
    }

    // Check if program has reports
    const [reports] = await connection.execute(
      'SELECT id FROM reports WHERE program_id = ?',
      [id]
    );

    if (reports.length > 0) {
      connection.release();
      return res.status(400).json({ 
        error: 'Cannot delete program with existing reports. Set status to inactive instead.' 
      });
    }

    await connection.execute('DELETE FROM programs WHERE id = ? AND org_id = ?', [id, orgId]);
    connection.release();

    res.json({ message: 'Program deleted successfully' });

  } catch (error) {
    console.error('Delete program error:', error);
    res.status(500).json({ error: 'Failed to delete program' });
  }
});

// Get all programs (admin only)
router.get('/admin/all', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [programs] = await connection.execute(`
      SELECT p.*, u.org_name, u.username as org_username
      FROM programs p
      JOIN users u ON p.org_id = u.id
      ORDER BY p.created_at DESC
    `);
    connection.release();

    res.json({ programs });
  } catch (error) {
    console.error('Get all programs error:', error);
    res.status(500).json({ error: 'Failed to fetch programs' });
  }
});

module.exports = router; 