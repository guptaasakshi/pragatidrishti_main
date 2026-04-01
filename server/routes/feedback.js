const express = require('express');
const { getDb } = require('../db/connection');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// POST /api/feedback
router.post('/', authenticate, authorize('CITIZEN'), (req, res) => {
  const db = getDb();
  const { project_id, rating, comment } = req.body;
  if (!project_id || !rating) return res.status(400).json({ error: 'Project ID and rating required' });

  // Check if already submitted
  const existing = db.prepare('SELECT id FROM feedbacks WHERE user_id = ? AND project_id = ?').get(req.user.id, project_id);
  if (existing) return res.status(409).json({ error: 'You have already submitted feedback for this project' });

  const result = db.prepare('INSERT INTO feedbacks (user_id, project_id, rating, comment) VALUES (?, ?, ?, ?)')
    .run(req.user.id, project_id, rating, comment);

  // Update contractor avg rating
  const project = db.prepare('SELECT assigned_contractor_id FROM projects WHERE id = ?').get(project_id);
  if (project?.assigned_contractor_id) {
    const avgRating = db.prepare(`SELECT AVG(f.rating) as avg FROM feedbacks f 
      JOIN projects p ON f.project_id = p.id WHERE p.assigned_contractor_id = ?`)
      .get(project.assigned_contractor_id);
    if (avgRating?.avg) {
      db.prepare('UPDATE contractor_stats SET avg_rating = ? WHERE contractor_id = ?')
        .run(Math.round(avgRating.avg * 100) / 100, project.assigned_contractor_id);
    }
  }

  res.status(201).json({ message: 'Feedback submitted', id: result.lastInsertRowid });
});

// GET /api/feedback/project/:id
router.get('/project/:id', authenticate, (req, res) => {
  const db = getDb();
  const feedbacks = db.prepare(
    'SELECT f.*, u.name as user_name FROM feedbacks f JOIN users u ON f.user_id = u.id WHERE f.project_id = ? ORDER BY f.created_at DESC'
  ).all(req.params.id);
  const avgRating = db.prepare('SELECT AVG(rating) as avg, COUNT(*) as count FROM feedbacks WHERE project_id = ?').get(req.params.id);
  res.json({ feedbacks, avgRating: avgRating.avg ? Math.round(avgRating.avg * 10) / 10 : null, totalFeedbacks: avgRating.count });
});

module.exports = router;
