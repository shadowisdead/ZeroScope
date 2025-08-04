const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken, requireAdmin, requireUser } = require('../middleware/auth');

const router = express.Router();

// Get all users (admin only)
router.get('/admin/all', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [users] = await connection.execute(`
      SELECT id, username, email, role, org_name, created_at, updated_at
      FROM users
      ORDER BY created_at DESC
    `);
    connection.release();

    res.json({ users });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get user profile
router.get('/profile', [authenticateToken, requireUser], async (req, res) => {
  try {
    const userId = req.user.id;
    
    const connection = await pool.getConnection();
    const [users] = await connection.execute(`
      SELECT id, username, email, role, org_name, created_at, updated_at
      FROM users WHERE id = ?
    `, [userId]);
    connection.release();

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: users[0] });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
router.put('/profile', [
  authenticateToken,
  requireUser,
  body('username')
    .optional()
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be between 3 and 50 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email address'),
  body('org_name')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Organization name must be less than 100 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = req.user.id;
    const updates = req.body;

    const connection = await pool.getConnection();

    // Check if username or email already exists (if being updated)
    if (updates.username || updates.email) {
      let checkQuery = 'SELECT id FROM users WHERE (';
      let checkParams = [];
      
      if (updates.username) {
        checkQuery += 'username = ?';
        checkParams.push(updates.username);
      }
      
      if (updates.email) {
        if (updates.username) checkQuery += ' OR ';
        checkQuery += 'email = ?';
        checkParams.push(updates.email);
      }
      
      checkQuery += ') AND id != ?';
      checkParams.push(userId);

      const [existingUsers] = await connection.execute(checkQuery, checkParams);
      
      if (existingUsers.length > 0) {
        connection.release();
        return res.status(400).json({ error: 'Username or email already exists' });
      }
    }

    // Build update query
    const updateFields = [];
    const updateValues = [];
    
    Object.keys(updates).forEach(key => {
      if (['username', 'email', 'org_name'].includes(key)) {
        updateFields.push(`${key} = ?`);
        updateValues.push(updates[key]);
      }
    });

    if (updateFields.length === 0) {
      connection.release();
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    updateValues.push(userId);

    await connection.execute(`
      UPDATE users 
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, updateValues);

    // Get updated user
    const [users] = await connection.execute(`
      SELECT id, username, email, role, org_name, created_at, updated_at
      FROM users WHERE id = ?
    `, [userId]);

    connection.release();

    res.json({
      message: 'Profile updated successfully',
      user: users[0]
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Change password
router.put('/change-password', [
  authenticateToken,
  requireUser,
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    const connection = await pool.getConnection();

    // Get current user password
    const [users] = await connection.execute(
      'SELECT password FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const bcrypt = require('bcryptjs');
    const isPasswordValid = await bcrypt.compare(currentPassword, users[0].password);
    
    if (!isPasswordValid) {
      connection.release();
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await connection.execute(
      'UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [hashedPassword, userId]
    );

    connection.release();

    res.json({ message: 'Password changed successfully' });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// Get user statistics (for dashboard)
router.get('/stats', [authenticateToken, requireUser], async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const connection = await pool.getConnection();

    let stats = {};

    if (userRole === 'user') {
      // User statistics
      const [reportStats] = await connection.execute(`
        SELECT 
          COUNT(*) as total_reports,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_reports,
          SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) as accepted_reports,
          SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved_reports,
          SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected_reports
        FROM reports WHERE user_id = ?
      `, [userId]);

      const [rewardStats] = await connection.execute(`
        SELECT 
          COUNT(*) as total_rewards,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_rewards,
          SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) as paid_rewards,
          SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) as total_earned
        FROM rewards r
        JOIN reports rep ON r.report_id = rep.id
        WHERE rep.user_id = ?
      `, [userId]);

      stats = {
        reports: reportStats[0],
        rewards: rewardStats[0]
      };

    } else if (userRole === 'organization') {
      // Organization statistics
      const [programStats] = await connection.execute(`
        SELECT 
          COUNT(*) as total_programs,
          SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_programs,
          SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive_programs
        FROM programs WHERE org_id = ?
      `, [userId]);

      const [reportStats] = await connection.execute(`
        SELECT 
          COUNT(*) as total_reports,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_reports,
          SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) as accepted_reports,
          SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved_reports,
          SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected_reports
        FROM reports r
        JOIN programs p ON r.program_id = p.id
        WHERE p.org_id = ?
      `, [userId]);

      stats = {
        programs: programStats[0],
        reports: reportStats[0]
      };

    } else if (userRole === 'admin') {
      // Admin statistics
      const [userStats] = await connection.execute(`
        SELECT 
          COUNT(*) as total_users,
          SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END) as security_researchers,
          SUM(CASE WHEN role = 'organization' THEN 1 ELSE 0 END) as organizations,
          SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admins
        FROM users
      `);

      const [programStats] = await connection.execute(`
        SELECT 
          COUNT(*) as total_programs,
          SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_programs,
          SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive_programs
        FROM programs
      `);

      const [reportStats] = await connection.execute(`
        SELECT 
          COUNT(*) as total_reports,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_reports,
          SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) as accepted_reports,
          SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved_reports,
          SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected_reports
        FROM reports
      `);

      const [rewardStats] = await connection.execute(`
        SELECT 
          COUNT(*) as total_rewards,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_rewards,
          SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) as paid_rewards,
          SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) as total_paid
        FROM rewards
      `);

      stats = {
        users: userStats[0],
        programs: programStats[0],
        reports: reportStats[0],
        rewards: rewardStats[0]
      };
    }

    connection.release();

    res.json({ stats });

  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

module.exports = router; 