const express = require('express');
const { getDb } = require('../db/connection');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/projects
router.get('/', authenticate, (req, res) => {
  const db = getDb();
  const { city_id, status, category } = req.query;
  let query = `SELECT p.*, c.name as city_name, u.name as contractor_name 
    FROM projects p LEFT JOIN cities c ON p.city_id = c.id 
    LEFT JOIN users u ON p.assigned_contractor_id = u.id WHERE 1=1`;
  const params = [];
  if (city_id) { query += ' AND p.city_id = ?'; params.push(city_id); }
  if (status) { query += ' AND p.status = ?'; params.push(status); }
  if (category) { query += ' AND p.category = ?'; params.push(category); }
  query += ' ORDER BY p.created_at DESC';
  res.json(db.prepare(query).all(...params));
});

// GET /api/projects/:id
router.get('/:id', authenticate, (req, res) => {
  const db = getDb();
  const project = db.prepare(`SELECT p.*, c.name as city_name, c.state as city_state,
    u.name as contractor_name, u.email as contractor_email, u.phone as contractor_phone, u.specialization as contractor_specialization,
    cr.name as created_by_name
    FROM projects p LEFT JOIN cities c ON p.city_id = c.id 
    LEFT JOIN users u ON p.assigned_contractor_id = u.id
    LEFT JOIN users cr ON p.created_by = cr.id
    WHERE p.id = ?`).get(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const progress = db.prepare('SELECT * FROM project_progress WHERE project_id = ? ORDER BY created_at DESC').all(req.params.id);
  const materials = db.prepare('SELECT * FROM material_logs WHERE project_id = ? ORDER BY created_at DESC').all(req.params.id);
  const verifications = db.prepare('SELECT * FROM ai_verifications WHERE project_id = ? ORDER BY created_at DESC').all(req.params.id);
  const feedbacks = db.prepare(`SELECT f.*, u.name as user_name FROM feedbacks f JOIN users u ON f.user_id = u.id 
    WHERE f.project_id = ? ORDER BY f.created_at DESC`).all(req.params.id);
  const bidCount = db.prepare('SELECT COUNT(*) as count FROM bids WHERE project_id = ?').get(req.params.id).count;

  res.json({ ...project, progress, materials, verifications, feedbacks, bidCount });
});

// POST /api/projects
router.post('/', authenticate, authorize('MAIN_GOVT', 'ADMIN'), (req, res) => {
  const db = getDb();
  const { title, description, city_id, budget, start_date, end_date, bid_deadline, category } = req.body;
  if (!title || !city_id || !budget) return res.status(400).json({ error: 'Title, city, and budget required' });

  const result = db.prepare(
    `INSERT INTO projects (title, description, city_id, budget, start_date, end_date, bid_deadline, status, category, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'BIDDING', ?, ?)`
  ).run(title, description, city_id, budget, start_date, end_date, bid_deadline, category, req.user.id);

  // Notify all contractors
  const contractors = db.prepare("SELECT id FROM users WHERE role = 'CONTRACTOR' AND status = 'APPROVED'").all();
  const insertNotif = db.prepare('INSERT INTO notifications (user_id, type, title, message, data) VALUES (?, ?, ?, ?, ?)');
  contractors.forEach(c => {
    insertNotif.run(c.id, 'PROJECT', 'New Project Available', `${title} is now open for bidding!`, JSON.stringify({ projectId: result.lastInsertRowid }));
  });

  res.status(201).json({ message: 'Project created', projectId: result.lastInsertRowid });
});

// PUT /api/projects/:id
router.put('/:id', authenticate, authorize('MAIN_GOVT', 'ADMIN'), (req, res) => {
  const db = getDb();
  const { title, description, budget, start_date, end_date, bid_deadline, status, category } = req.body;
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  db.prepare(`UPDATE projects SET title=?, description=?, budget=?, start_date=?, end_date=?, bid_deadline=?, status=?, category=? WHERE id=?`)
    .run(title || project.title, description || project.description, budget || project.budget,
      start_date || project.start_date, end_date || project.end_date, bid_deadline || project.bid_deadline,
      status || project.status, category || project.category, req.params.id);

  res.json({ message: 'Project updated' });
});

module.exports = router;
