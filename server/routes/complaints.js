const express = require('express');
const { getDb } = require('../db/connection');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// POST /api/complaints
router.post('/', authenticate, authorize('CITIZEN'), upload.single('photo'), (req, res) => {
  const db = getDb();
  const { category, title, description, city_id, latitude, longitude } = req.body;
  if (!category || !title || !description) return res.status(400).json({ error: 'Category, title, and description required' });
  if (!req.file) return res.status(400).json({ error: 'Geo-tagged photo is mandatory' });
  if (!latitude || !longitude) return res.status(400).json({ error: 'Location coordinates are mandatory' });

  const cityId = city_id || req.user.city_id;
  
  // Auto-assign to employee of that city
  const employee = db.prepare("SELECT id FROM users WHERE role = 'GOVT_EMPLOYEE' AND city_id = ? AND status = 'APPROVED' LIMIT 1").get(cityId);
  
  const photo_url = '/uploads/' + req.file.filename;

  const result = db.prepare(
    `INSERT INTO complaints (user_id, city_id, category, title, description, status, assigned_employee_id, photo_url, latitude, longitude, geo_verified) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(req.user.id, cityId, category, title, description, 'OPEN', employee ? employee.id : null, photo_url, latitude, longitude, 'VERIFIED');

  // Notify assigned employee
  if (employee) {
    db.prepare('INSERT INTO notifications (user_id, type, title, message, data) VALUES (?, ?, ?, ?, ?)')
      .run(employee.id, 'COMPLAINT', 'New Complaint Received', `New ${category} complaint: "${title}"`,
        JSON.stringify({ complaintId: result.lastInsertRowid }));
  }

  res.status(201).json({ message: 'Complaint submitted', complaintId: result.lastInsertRowid });
});

// GET /api/complaints
router.get('/', authenticate, (req, res) => {
  const db = getDb();
  let query, params = [];

  if (req.user.role === 'CITIZEN') {
    query = `SELECT co.*, c.name as city_name, u.name as assigned_employee_name 
      FROM complaints co LEFT JOIN cities c ON co.city_id = c.id 
      LEFT JOIN users u ON co.assigned_employee_id = u.id
      WHERE co.user_id = ? ORDER BY co.created_at DESC`;
    params = [req.user.id];
  } else if (req.user.role === 'GOVT_EMPLOYEE') {
    query = `SELECT co.*, c.name as city_name, u.name as citizen_name 
      FROM complaints co LEFT JOIN cities c ON co.city_id = c.id 
      LEFT JOIN users u ON co.user_id = u.id
      WHERE co.assigned_employee_id = ? ORDER BY co.created_at DESC`;
    params = [req.user.id];
  } else {
    // Admin/Govt sees all
    const { city_id, status } = req.query;
    query = `SELECT co.*, c.name as city_name, u.name as citizen_name, e.name as assigned_employee_name 
      FROM complaints co LEFT JOIN cities c ON co.city_id = c.id 
      LEFT JOIN users u ON co.user_id = u.id 
      LEFT JOIN users e ON co.assigned_employee_id = e.id WHERE 1=1`;
    if (city_id) { query += ' AND co.city_id = ?'; params.push(city_id); }
    if (status) { query += ' AND co.status = ?'; params.push(status); }
    query += ' ORDER BY co.created_at DESC';
  }

  res.json(db.prepare(query).all(...params));
});

// GET /api/complaints/:id
router.get('/:id', authenticate, (req, res) => {
  const db = getDb();
  const complaint = db.prepare(`SELECT co.*, c.name as city_name, u.name as citizen_name, u.email as citizen_email,
    e.name as assigned_employee_name FROM complaints co 
    LEFT JOIN cities c ON co.city_id = c.id 
    LEFT JOIN users u ON co.user_id = u.id
    LEFT JOIN users e ON co.assigned_employee_id = e.id
    WHERE co.id = ?`).get(req.params.id);
  if (!complaint) return res.status(404).json({ error: 'Complaint not found' });

  const updates = db.prepare(`SELECT cu.*, u.name as employee_name FROM complaint_updates cu 
    LEFT JOIN users u ON cu.employee_id = u.id 
    WHERE cu.complaint_id = ? ORDER BY cu.created_at ASC`).all(req.params.id);

  // Calculate days since creation
  const daysOpen = Math.floor((Date.now() - new Date(complaint.created_at).getTime()) / (1000 * 60 * 60 * 24));

  res.json({ ...complaint, updates, daysOpen });
});

// PUT /api/complaints/:id — Employee updates complaint
router.put('/:id', authenticate, authorize('GOVT_EMPLOYEE', 'ADMIN', 'MAIN_GOVT'), (req, res) => {
  const db = getDb();
  const { status, message } = req.body;
  
  const complaint = db.prepare('SELECT * FROM complaints WHERE id = ?').get(req.params.id);
  if (!complaint) return res.status(404).json({ error: 'Complaint not found' });

  if (status) {
    db.prepare('UPDATE complaints SET status = ?, resolved_at = ? WHERE id = ?')
      .run(status, status === 'RESOLVED' ? new Date().toISOString() : null, req.params.id);
  }

  if (message) {
    db.prepare('INSERT INTO complaint_updates (complaint_id, employee_id, message) VALUES (?, ?, ?)')
      .run(req.params.id, req.user.id, message);
  }

  // Notify citizen
  db.prepare('INSERT INTO notifications (user_id, type, title, message, data) VALUES (?, ?, ?, ?, ?)')
    .run(complaint.user_id, 'COMPLAINT', 'Complaint Updated', 
      `Your complaint "${complaint.title}" has been updated${status ? ` to ${status}` : ''}.`,
      JSON.stringify({ complaintId: req.params.id }));

  res.json({ message: 'Complaint updated' });
});

module.exports = router;
