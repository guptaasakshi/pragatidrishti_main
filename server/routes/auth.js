const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb } = require('../db/connection');
const { authenticate, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/signup
router.post('/signup', (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const db = getDb();

    // Check if email already exists
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    // Determine role from email domain
    let role = 'CITIZEN';
    let status = 'APPROVED'; // Citizens are automatically approved
    let message = 'Signup successful! You can now log in.';

    if (email.endsWith('@pragati.gov.in')) {
      role = 'MAIN_GOVT';
      status = 'PENDING';
      message = 'Signup successful. Awaiting admin approval.';
    } else if (email.endsWith('@gov.pragati.in')) {
      role = 'GOVT_EMPLOYEE';
      status = 'PENDING';
      message = 'Signup successful. Awaiting admin approval.';
    } else if (email.endsWith('@congov.mail.in')) {
      role = 'CONTRACTOR';
      status = 'PENDING';
      message = 'Signup successful. Awaiting admin approval.';
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const result = db.prepare(
      'INSERT INTO users (name, email, password, role, status, phone) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(name, email, hashedPassword, role, status, phone || null);

    res.status(201).json({
      message: message,
      userId: result.lastInsertRowid,
      role,
      status
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    if (user.status === 'PENDING') return res.status(403).json({ error: 'Account pending approval' });
    if (user.status === 'REJECTED') return res.status(403).json({ error: 'Account has been rejected' });

    const valid = bcrypt.compareSync(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    const { password: _, ...userWithoutPassword } = user;
    res.json({ token, user: userWithoutPassword });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  const db = getDb();
  const user = db.prepare(
    'SELECT u.id, u.name, u.email, u.role, u.city_id, u.status, u.phone, u.specialization, c.name as city_name FROM users u LEFT JOIN cities c ON u.city_id = c.id WHERE u.id = ?'
  ).get(req.user.id);
  res.json(user);
});

module.exports = router;
