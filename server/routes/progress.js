const express = require('express');
const { getDb } = require('../db/connection');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// POST /api/projects/:id/progress
router.post('/:projectId/progress', authenticate, authorize('CONTRACTOR'), (req, res) => {
  const db = getDb();
  const { percentage, description, photo_url, bim_data } = req.body;
  if (percentage == null) return res.status(400).json({ error: 'Percentage required' });

  const project = db.prepare('SELECT * FROM projects WHERE id = ? AND assigned_contractor_id = ?')
    .get(req.params.projectId, req.user.id);
  if (!project) return res.status(404).json({ error: 'Project not found or not assigned to you' });

  // Update project status
  if (percentage > 0 && project.status === 'ASSIGNED') {
    db.prepare("UPDATE projects SET status = 'IN_PROGRESS' WHERE id = ?").run(req.params.projectId);
  }
  if (percentage >= 100) {
    db.prepare("UPDATE projects SET status = 'COMPLETED' WHERE id = ?").run(req.params.projectId);
    // Update contractor stats
    const existing = db.prepare('SELECT * FROM contractor_stats WHERE contractor_id = ?').get(req.user.id);
    if (existing) {
      db.prepare('UPDATE contractor_stats SET projects_completed = projects_completed + 1, total_value = total_value + ? WHERE contractor_id = ?')
        .run(project.budget, req.user.id);
    } else {
      db.prepare('INSERT INTO contractor_stats (contractor_id, projects_completed, total_value, avg_rating, on_time_pct) VALUES (?, 1, ?, 0, 100)')
        .run(req.user.id, project.budget);
    }
  }

  const result = db.prepare(
    'INSERT INTO project_progress (project_id, contractor_id, percentage, description, photo_url, bim_data) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(req.params.projectId, req.user.id, percentage, description, photo_url, bim_data);

  // Notify govt
  const govt = db.prepare("SELECT id FROM users WHERE role = 'MAIN_GOVT' LIMIT 1").get();
  if (govt) {
    db.prepare('INSERT INTO notifications (user_id, type, title, message, data) VALUES (?, ?, ?, ?, ?)')
      .run(govt.id, 'PROGRESS', 'Progress Update', `${project.title}: ${percentage}% complete`,
        JSON.stringify({ projectId: req.params.projectId }));
  }

  res.status(201).json({ message: 'Progress updated', progressId: result.lastInsertRowid });
});

// GET /api/projects/:id/progress
router.get('/:projectId/progress', authenticate, (req, res) => {
  const db = getDb();
  const progress = db.prepare(
    'SELECT pp.*, u.name as contractor_name FROM project_progress pp JOIN users u ON pp.contractor_id = u.id WHERE pp.project_id = ? ORDER BY pp.created_at DESC'
  ).all(req.params.projectId);
  res.json(progress);
});

// POST /api/projects/:id/materials
router.post('/:projectId/materials', authenticate, authorize('CONTRACTOR'), (req, res) => {
  const db = getDb();
  const { item, quantity, unit, unit_price, dimensions } = req.body;
  if (!item || !quantity || !unit_price) return res.status(400).json({ error: 'Item, quantity, and unit_price required' });

  const total = quantity * unit_price;
  const result = db.prepare(
    'INSERT INTO material_logs (project_id, contractor_id, item, quantity, unit, unit_price, total, dimensions) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(req.params.projectId, req.user.id, item, quantity, unit, unit_price, total, dimensions);

  res.status(201).json({ message: 'Material log added', id: result.lastInsertRowid, total });
});

// GET /api/projects/:id/materials
router.get('/:projectId/materials', authenticate, (req, res) => {
  const db = getDb();
  const materials = db.prepare('SELECT * FROM material_logs WHERE project_id = ? ORDER BY created_at DESC').all(req.params.projectId);
  res.json(materials);
});

module.exports = router;
