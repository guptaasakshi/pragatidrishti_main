const express = require('express');
const { getDb } = require('../db/connection');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/admin/pending-users
router.get('/pending-users', authenticate, authorize('ADMIN'), (req, res) => {
  const db = getDb();
  const users = db.prepare(
    `SELECT u.id, u.name, u.email, u.role, u.city_id, u.status, u.phone, u.specialization, u.created_at, c.name as city_name
     FROM users u LEFT JOIN cities c ON u.city_id = c.id WHERE u.status = 'PENDING' ORDER BY u.created_at DESC`
  ).all();
  res.json(users);
});

// POST /api/admin/approve/:id
router.post('/approve/:id', authenticate, authorize('ADMIN'), (req, res) => {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  db.prepare('UPDATE users SET status = ? WHERE id = ?').run('APPROVED', req.params.id);
  
  // Send notification
  db.prepare('INSERT INTO notifications (user_id, type, title, message) VALUES (?, ?, ?, ?)')
    .run(req.params.id, 'ACCOUNT', 'Account Approved', 'Your account has been approved. Welcome to Pragati!');
  
  res.json({ message: 'User approved successfully' });
});

// POST /api/admin/reject/:id
router.post('/reject/:id', authenticate, authorize('ADMIN'), (req, res) => {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  db.prepare('UPDATE users SET status = ? WHERE id = ?').run('REJECTED', req.params.id);
  res.json({ message: 'User rejected' });
});

// GET /api/admin/stats
router.get('/stats', authenticate, authorize('ADMIN'), (req, res) => {
  const db = getDb();
  const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  const pendingUsers = db.prepare("SELECT COUNT(*) as count FROM users WHERE status = 'PENDING'").get().count;
  const totalProjects = db.prepare('SELECT COUNT(*) as count FROM projects').get().count;
  const totalComplaints = db.prepare('SELECT COUNT(*) as count FROM complaints').get().count;
  const totalCities = db.prepare('SELECT COUNT(*) as count FROM cities').get().count;
  const usersByRole = db.prepare("SELECT role, COUNT(*) as count FROM users WHERE status = 'APPROVED' GROUP BY role").all();
  const projectsByStatus = db.prepare('SELECT status, COUNT(*) as count FROM projects GROUP BY status').all();
  res.json({ totalUsers, pendingUsers, totalProjects, totalComplaints, totalCities, usersByRole, projectsByStatus });
});

// GET /api/admin/users
router.get('/users', authenticate, authorize('ADMIN'), (req, res) => {
  const db = getDb();
  const { role, status, city_id } = req.query;
  let query = `SELECT u.id, u.name, u.email, u.role, u.city_id, u.status, u.phone, u.specialization, u.created_at, c.name as city_name
     FROM users u LEFT JOIN cities c ON u.city_id = c.id WHERE 1=1`;
  const params = [];
  if (role) { query += ' AND u.role = ?'; params.push(role); }
  if (status) { query += ' AND u.status = ?'; params.push(status); }
  if (city_id) { query += ' AND u.city_id = ?'; params.push(city_id); }
  query += ' ORDER BY u.created_at DESC';
  res.json(db.prepare(query).all(...params));
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', authenticate, authorize('ADMIN'), (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ message: 'User deleted' });
});

// GET /api/admin/cities
router.get('/cities', authenticate, (req, res) => {
  const db = getDb();
  res.json(db.prepare('SELECT * FROM cities').all());
});

module.exports = router;
