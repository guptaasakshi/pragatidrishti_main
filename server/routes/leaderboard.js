const express = require('express');
const { getDb } = require('../db/connection');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/leaderboard
router.get('/', authenticate, (req, res) => {
  const db = getDb();
  const leaderboard = db.prepare(`
    SELECT cs.*, u.name as contractor_name, u.email, u.specialization, u.phone,
    c.name as city_name
    FROM contractor_stats cs 
    JOIN users u ON cs.contractor_id = u.id
    LEFT JOIN cities c ON u.city_id = c.id
    ORDER BY cs.projects_completed DESC, cs.avg_rating DESC
  `).all();
  res.json(leaderboard);
});

// GET /api/leaderboard/citizen-heroes — Rank citizens by civic engagement
router.get('/citizen-heroes', authenticate, (req, res) => {
  const db = getDb();
  const heroes = db.prepare(`
    SELECT 
      u.id,
      u.name,
      u.email,
      c.name as city_name,
      COALESCE(comp.complaint_count, 0) as complaints_filed,
      COALESCE(comp.resolved_count, 0) as complaints_resolved,
      COALESCE(fb.feedback_count, 0) as feedbacks_given,
      COALESCE(fb.avg_rating, 0) as avg_feedback_rating,
      COALESCE(sr.survey_responses, 0) as survey_responses,
      (COALESCE(comp.complaint_count, 0) * 3 + COALESCE(fb.feedback_count, 0) * 2 + COALESCE(sr.survey_responses, 0) * 5) as engagement_score
    FROM users u
    LEFT JOIN cities c ON u.city_id = c.id
    LEFT JOIN (
      SELECT user_id, 
        COUNT(*) as complaint_count,
        SUM(CASE WHEN status = 'RESOLVED' THEN 1 ELSE 0 END) as resolved_count
      FROM complaints GROUP BY user_id
    ) comp ON u.id = comp.user_id
    LEFT JOIN (
      SELECT user_id, COUNT(*) as feedback_count, ROUND(AVG(rating), 1) as avg_rating
      FROM feedbacks GROUP BY user_id
    ) fb ON u.id = fb.user_id
    LEFT JOIN (
      SELECT user_id, COUNT(*) as survey_responses
      FROM price_responses GROUP BY user_id
    ) sr ON u.id = sr.user_id
    WHERE u.role = 'CITIZEN' AND u.status = 'APPROVED'
      AND (COALESCE(comp.complaint_count, 0) + COALESCE(fb.feedback_count, 0) + COALESCE(sr.survey_responses, 0)) > 0
    ORDER BY engagement_score DESC, complaints_filed DESC
  `).all();
  res.json(heroes);
});

module.exports = router;
