const express = require('express');
const { getDb } = require('../db/connection');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// POST /api/projects/:id/bids — Contractor submits one-time blind bid
router.post('/projects/:id/bids', authenticate, authorize('CONTRACTOR'), (req, res) => {
  const db = getDb();
  const { amount, breakdown, notes } = req.body;
  if (!amount) return res.status(400).json({ error: 'Bid amount required' });

  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  if (project.status !== 'BIDDING') return res.status(400).json({ error: 'Project is not accepting bids' });

  // Check if contractor already bid
  const existing = db.prepare('SELECT id FROM bids WHERE project_id = ? AND contractor_id = ?').get(req.params.id, req.user.id);
  if (existing) return res.status(409).json({ error: 'You have already submitted a bid for this project' });

  // Check bid deadline
  if (project.bid_deadline && new Date(project.bid_deadline) < new Date()) {
    return res.status(400).json({ error: 'Bid deadline has passed' });
  }

  const result = db.prepare(
    'INSERT INTO bids (project_id, contractor_id, amount, breakdown, notes) VALUES (?, ?, ?, ?, ?)'
  ).run(req.params.id, req.user.id, amount, JSON.stringify(breakdown || {}), notes);

  // Notify govt
  const govtUser = db.prepare("SELECT id FROM users WHERE role = 'MAIN_GOVT' LIMIT 1").get();
  if (govtUser) {
    db.prepare('INSERT INTO notifications (user_id, type, title, message, data) VALUES (?, ?, ?, ?, ?)')
      .run(govtUser.id, 'BID', 'New Bid Received', `New bid of ₹${amount.toLocaleString()} received for ${project.title}`,
        JSON.stringify({ projectId: req.params.id, bidId: result.lastInsertRowid }));
  }

  res.status(201).json({ message: 'Bid submitted successfully', bidId: result.lastInsertRowid });
});

// GET /api/projects/:id/bids — Govt views all bids (contractors can't see others' bids)
router.get('/projects/:id/bids', authenticate, (req, res) => {
  const db = getDb();
  if (req.user.role === 'CONTRACTOR') {
    // Contractor can only see own bid
    const bid = db.prepare('SELECT * FROM bids WHERE project_id = ? AND contractor_id = ?').get(req.params.id, req.user.id);
    return res.json(bid ? [bid] : []);
  }
  // Govt/Admin can see all bids
  const bids = db.prepare(
    `SELECT b.*, u.name as contractor_name, u.email as contractor_email, u.specialization as contractor_specialization
     FROM bids b JOIN users u ON b.contractor_id = u.id 
     WHERE b.project_id = ? ORDER BY b.amount ASC`
  ).all(req.params.id);
  res.json(bids);
});

// POST /api/bids/:id/approve — Govt approves a bid
router.post('/:id/approve', authenticate, authorize('MAIN_GOVT', 'ADMIN'), (req, res) => {
  const db = getDb();
  const bid = db.prepare('SELECT * FROM bids WHERE id = ?').get(req.params.id);
  if (!bid) return res.status(404).json({ error: 'Bid not found' });

  // Approve this bid, reject all others
  db.prepare("UPDATE bids SET status = 'APPROVED' WHERE id = ?").run(req.params.id);
  db.prepare("UPDATE bids SET status = 'REJECTED' WHERE project_id = ? AND id != ?").run(bid.project_id, req.params.id);
  
  // Assign contractor to project
  db.prepare("UPDATE projects SET status = 'ASSIGNED', assigned_contractor_id = ? WHERE id = ?").run(bid.contractor_id, bid.project_id);

  // Notify winning contractor
  const project = db.prepare('SELECT title FROM projects WHERE id = ?').get(bid.project_id);
  db.prepare('INSERT INTO notifications (user_id, type, title, message, data) VALUES (?, ?, ?, ?, ?)')
    .run(bid.contractor_id, 'BID', 'Bid Approved!', `Your bid for "${project.title}" has been approved!`,
      JSON.stringify({ projectId: bid.project_id }));

  // Notify rejected contractors
  const rejected = db.prepare('SELECT contractor_id FROM bids WHERE project_id = ? AND id != ?').all(bid.project_id, req.params.id);
  rejected.forEach(r => {
    db.prepare('INSERT INTO notifications (user_id, type, title, message, data) VALUES (?, ?, ?, ?, ?)')
      .run(r.contractor_id, 'BID', 'Bid Not Selected', `Another contractor has been selected for "${project.title}".`,
        JSON.stringify({ projectId: bid.project_id }));
  });

  res.json({ message: 'Bid approved, contractor assigned' });
});

// GET /api/bids/my — Contractor's all bids
router.get('/my', authenticate, authorize('CONTRACTOR'), (req, res) => {
  const db = getDb();
  const bids = db.prepare(
    `SELECT b.*, p.title as project_title, p.budget as project_budget, p.status as project_status, 
     c.name as city_name FROM bids b 
     JOIN projects p ON b.project_id = p.id 
     LEFT JOIN cities c ON p.city_id = c.id
     WHERE b.contractor_id = ? ORDER BY b.created_at DESC`
  ).all(req.user.id);
  res.json(bids);
});

module.exports = router;
