const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken, requireUser } = require('../middleware/auth');

const router = express.Router();

// Get messages for a specific report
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

    // Get messages for the report
    const [messages] = await connection.execute(`
      SELECT m.*, 
             sender.username as sender_username,
             receiver.username as receiver_username
      FROM messages m
      JOIN users sender ON m.sender_id = sender.id
      JOIN users receiver ON m.receiver_id = receiver.id
      WHERE m.report_id = ?
      ORDER BY m.created_at ASC
    `, [reportId]);

    connection.release();

    res.json({ messages });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Send a message
router.post('/', [
  authenticateToken,
  requireUser,
  body('report_id')
    .isInt()
    .withMessage('Valid report ID is required'),
  body('receiver_id')
    .isInt()
    .withMessage('Valid receiver ID is required'),
  body('content')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message content must be between 1 and 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { report_id, receiver_id, content } = req.body;
    const sender_id = req.user.id;
    const userRole = req.user.role;

    const connection = await pool.getConnection();

    // Check if report exists and user has access
    const [reports] = await connection.execute(`
      SELECT r.user_id, p.org_id
      FROM reports r
      JOIN programs p ON r.program_id = p.id
      WHERE r.id = ?
    `, [report_id]);

    if (reports.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Report not found' });
    }

    const report = reports[0];

    // Check access permissions
    if (userRole !== 'admin' && report.user_id !== sender_id && report.org_id !== sender_id) {
      connection.release();
      return res.status(403).json({ error: 'Access denied' });
    }

    // Check if receiver exists and is involved in the report
    const [receivers] = await connection.execute(`
      SELECT id, role FROM users WHERE id = ?
    `, [receiver_id]);

    if (receivers.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Receiver not found' });
    }

    const receiver = receivers[0];

    // Validate receiver is involved in the report (admin, reporter, or organization)
    if (userRole !== 'admin' && 
        receiver.role !== 'admin' && 
        receiver.id !== report.user_id && 
        receiver.id !== report.org_id) {
      connection.release();
      return res.status(403).json({ error: 'Invalid receiver' });
    }

    // Insert message
    const [result] = await connection.execute(`
      INSERT INTO messages (report_id, sender_id, receiver_id, content)
      VALUES (?, ?, ?, ?)
    `, [report_id, sender_id, receiver_id, content]);

    // Get the created message with sender/receiver info
    const [messages] = await connection.execute(`
      SELECT m.*, 
             sender.username as sender_username,
             receiver.username as receiver_username
      FROM messages m
      JOIN users sender ON m.sender_id = sender.id
      JOIN users receiver ON m.receiver_id = receiver.id
      WHERE m.id = ?
    `, [result.insertId]);

    connection.release();

    res.status(201).json({
      message: 'Message sent successfully',
      messageData: messages[0]
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Get user's conversations (reports they're involved in)
router.get('/conversations', [authenticateToken, requireUser], async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const connection = await pool.getConnection();

    let query = `
      SELECT DISTINCT r.id as report_id, r.title as report_title, r.status as report_status,
             r.created_at as report_created_at,
             p.title as program_title,
             u.username as reporter_username,
             org.org_name, org.username as org_username,
             (SELECT COUNT(*) FROM messages m WHERE m.report_id = r.id) as message_count,
             (SELECT MAX(m.created_at) FROM messages m WHERE m.report_id = r.id) as last_message_at
      FROM reports r
      JOIN programs p ON r.program_id = p.id
      JOIN users u ON r.user_id = u.id
      JOIN users org ON p.org_id = org.id
      WHERE 1=1
    `;

    let params = [];

    if (userRole !== 'admin') {
      query += ' AND (r.user_id = ? OR p.org_id = ?)';
      params.push(userId, userId);
    }

    query += ' ORDER BY last_message_at DESC, r.created_at DESC';

    const [conversations] = await connection.execute(query, params);
    connection.release();

    res.json({ conversations });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

// Get unread message count for user
router.get('/unread-count', [authenticateToken, requireUser], async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const connection = await pool.getConnection();

    let query = `
      SELECT COUNT(*) as unread_count
      FROM messages m
      JOIN reports r ON m.report_id = r.id
      JOIN programs p ON r.program_id = p.id
      WHERE m.receiver_id = ?
    `;

    let params = [userId];

    if (userRole !== 'admin') {
      query += ' AND (r.user_id = ? OR p.org_id = ?)';
      params.push(userId, userId);
    }

    const [result] = await connection.execute(query, params);
    connection.release();

    res.json({ unreadCount: result[0].unread_count });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ error: 'Failed to fetch unread count' });
  }
});

module.exports = router; 