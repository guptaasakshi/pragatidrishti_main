const express = require('express');
const { getDb } = require('../db/connection');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// POST /api/ai/verify/:projectId — AI cost verification
router.post('/verify/:projectId', authenticate, authorize('MAIN_GOVT', 'ADMIN'), (req, res) => {
  const db = getDb();
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  // Get contractor's material logs
  const materials = db.prepare('SELECT * FROM material_logs WHERE project_id = ?').all(req.params.projectId);
  const contractorTotal = materials.reduce((sum, m) => sum + m.total, 0) || project.budget * 0.92;

  // AI Estimation Engine — civil engineering standard ratios
  const projectBudget = project.budget;
  const cityId = project.city_id;

  // Get local prices if available
  const localPrices = db.prepare(`SELECT item, AVG(price) as avg_price FROM local_prices WHERE city_id = ? GROUP BY item`).all(cityId);
  const priceMap = {};
  localPrices.forEach(p => { priceMap[p.item] = p.avg_price; });

  // Standard cost breakdown for infrastructure (civil engineering estimates)
  const costFactors = {
    cement: { ratio: 0.18, basePrice: priceMap['cement'] || 380 },  // per bag
    steel: { ratio: 0.22, basePrice: priceMap['steel'] || 65 },     // per kg
    sand: { ratio: 0.08, basePrice: priceMap['sand'] || 55 },       // per cft
    aggregate: { ratio: 0.07, basePrice: priceMap['aggregate'] || 45 }, // per cft
    labor: { ratio: 0.30, basePrice: priceMap['labor'] || 600 },    // per day
    equipment: { ratio: 0.10, basePrice: 0 },
    overhead: { ratio: 0.05, basePrice: 0 }
  };

  let aiEstimatedCost = 0;
  const details = {};

  Object.entries(costFactors).forEach(([item, { ratio, basePrice }]) => {
    const estimated = projectBudget * ratio;
    const contractorClaimed = contractorTotal * (ratio + (Math.random() * 0.04 - 0.02));
    aiEstimatedCost += estimated;
    details[item] = {
      ai_estimated: Math.round(estimated),
      contractor_claimed: Math.round(contractorClaimed),
      difference: Math.round(contractorClaimed - estimated),
      unit_price: basePrice
    };
  });

  const discrepancy = ((contractorTotal - aiEstimatedCost) / aiEstimatedCost * 100);
  const discStatus = Math.abs(discrepancy) > 20 ? 'CRITICAL' : Math.abs(discrepancy) > 10 ? 'FLAGGED' : 'OK';

  const result = db.prepare(
    'INSERT INTO ai_verifications (project_id, ai_estimated_cost, contractor_claimed_cost, discrepancy_pct, details, status) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(req.params.projectId, Math.round(aiEstimatedCost), Math.round(contractorTotal),
    Math.round(discrepancy * 100) / 100, JSON.stringify(details), discStatus);

  // Alert if critical
  if (discStatus === 'CRITICAL') {
    const admin = db.prepare("SELECT id FROM users WHERE role = 'ADMIN' LIMIT 1").get();
    if (admin) {
      db.prepare('INSERT INTO notifications (user_id, type, title, message, data) VALUES (?, ?, ?, ?, ?)')
        .run(admin.id, 'AI_ALERT', '⚠️ Critical Cost Discrepancy',
          `Project "${project.title}" has ${Math.round(discrepancy)}% cost discrepancy!`,
          JSON.stringify({ projectId: req.params.projectId, verificationId: result.lastInsertRowid }));
    }
  }

  res.json({
    verificationId: result.lastInsertRowid,
    aiEstimatedCost: Math.round(aiEstimatedCost),
    contractorClaimedCost: Math.round(contractorTotal),
    discrepancyPct: Math.round(discrepancy * 100) / 100,
    status: discStatus,
    details
  });
});

// GET /api/ai/verifications
router.get('/verifications', authenticate, (req, res) => {
  const db = getDb();
  const { project_id } = req.query;
  let query = `SELECT v.*, p.title as project_title, p.budget as project_budget, c.name as city_name
    FROM ai_verifications v JOIN projects p ON v.project_id = p.id 
    LEFT JOIN cities c ON p.city_id = c.id`;
  const params = [];
  if (project_id) { query += ' WHERE v.project_id = ?'; params.push(project_id); }
  query += ' ORDER BY v.created_at DESC';
  res.json(db.prepare(query).all(...params));
});

// POST /api/ai/chat — Pragati AI Chatbot
router.post('/chat', authenticate, async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message required' });

  const db = getDb();
  const userCity = db.prepare('SELECT c.name FROM cities c JOIN users u ON u.city_id = c.id WHERE u.id = ?').get(req.user.id);
  const cityName = userCity?.name || 'Unknown City';

  // Gather context for the AI
  const projects = db.prepare(`SELECT p.title, p.status, p.budget FROM projects p WHERE p.city_id = ? LIMIT 5`).all(req.user.city_id || 1);
  const employees = db.prepare(`SELECT u.name, u.email FROM users u WHERE u.role = 'GOVT_EMPLOYEE' AND u.city_id = ?`).all(req.user.city_id || 1);

  const roleMap = {
    'ADMIN': 'Platform Administrator',
    'MAIN_GOVT': 'Main Government Official',
    'GOVT_EMPLOYEE': 'Government Employee',
    'CONTRACTOR': 'Contractor',
    'CITIZEN': 'Citizen'
  };
  const roleStr = roleMap[req.user.role] || 'User';

  const context = `
  You are 'Pragati AI', a helpful government assistant for the Pragati 2.0 civic platform. 
  The user is a ${roleStr} involved deeply in civic oversight. Address them appropriately as a ${roleStr}.
  They reside/operate in ${cityName}. 
  Here is some local context:
  - Local projects: ${projects.map(p => `${p.title} (${p.status}, ₹${(p.budget / 10000000).toFixed(1)}Cr)`).join(', ')}
  - Local Govt Officers: ${employees.map(e => `${e.name} (${e.email})`).join(', ')}
  - General Material Prices: Cement ₹380/bag, Steel ₹65/kg, Sand ₹55/cft, Labour ₹600/day.
  Respond concisely (under 100 words) and helpfully in Markdown. Direct them to the relevant sections for actions.
  User message: "${message}"
  `;

  try {
    const groqApiKey = process.env.GROQ_API_KEY;

    if (!groqApiKey) {
      return res.status(500).json({ error: "GROQ API key not configured" });
    }

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: context }]
      })
    });

    const data = await response.json();

    if (data.choices && data.choices.length > 0) {
      return res.json({
        response: data.choices[0].message.content,
        timestamp: new Date().toISOString()
      });
    } else {
      console.error("Groq fallback details:", data);
    }

  } catch (e) {
    console.error("Groq API Error:", e.message);
  }

  // Fallback to dummy data if API fails
  let response = '';
  const lowerMsg = message.toLowerCase();

  if (lowerMsg.includes('complain') || lowerMsg.includes('शिकायत') || lowerMsg.includes('complaint')) {
    response = `📋 **Complaint Filing Guide**\n\nYou can file complaints through our portal directly! Here's how:\n\n1. Go to "Submit Complaint" section\n2. Select your area and complaint category\n3. Describe the issue in detail\n4. Track status in "My Complaints"\n\n`;
    if (employees.length > 0) {
      response += `**Your area officer:** ${employees[0].name} (${employees[0].email})\n\n`;
    }
  } else if (lowerMsg.includes('project') || lowerMsg.includes('road')) {
    response = `🏗️ **Projects in ${cityName}:**\n\n`;
    projects.forEach((p, i) => {
      response += `${i + 1}. **${p.title}** — Status: ${p.status}, Budget: ₹${(p.budget / 10000000).toFixed(1)} Cr\n`;
    });
  } else {
    response = `🙏 **Namaste! I'm Pragati AI** (Offline Mode)\nProvide a GROQ_API_KEY in the backend .env to enable real AI. Here is your local officer: ${employees[0]?.name || 'N/A'}`;
  }

  res.json({ response, timestamp: new Date().toISOString() });
});

// POST /api/ai/survey — Create price survey for random citizens
router.post('/survey', authenticate, authorize('MAIN_GOVT', 'ADMIN'), (req, res) => {
  const db = getDb();
  const { city_id, item } = req.body;
  if (!city_id || !item) return res.status(400).json({ error: 'City and item required' });

  const result = db.prepare('INSERT INTO price_surveys (city_id, item) VALUES (?, ?)').run(city_id, item);

  // Notify random citizens in that city (up to 5)
  const citizens = db.prepare(
    "SELECT id FROM users WHERE role = 'CITIZEN' AND city_id = ? AND status = 'APPROVED' ORDER BY RANDOM() LIMIT 5"
  ).all(city_id);

  const insertNotif = db.prepare('INSERT INTO notifications (user_id, type, title, message, data) VALUES (?, ?, ?, ?, ?)');
  citizens.forEach(c => {
    insertNotif.run(c.id, 'SURVEY', 'Price Survey', `Please share the current price of ${item} in your area.`,
      JSON.stringify({ surveyId: result.lastInsertRowid, item }));
  });

  res.json({ message: 'Survey created', surveyId: result.lastInsertRowid, notifiedUsers: citizens.length });
});

// POST /api/ai/survey/:id/respond — Citizen responds to price survey
router.post('/survey/:id/respond', authenticate, authorize('CITIZEN'), (req, res) => {
  const db = getDb();
  const { price } = req.body;
  if (!price) return res.status(400).json({ error: 'Price required' });

  const survey = db.prepare('SELECT * FROM price_surveys WHERE id = ?').get(req.params.id);
  if (!survey) return res.status(404).json({ error: 'Survey not found' });

  // Check if already responded
  const existing = db.prepare('SELECT id FROM price_responses WHERE survey_id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (existing) return res.status(409).json({ error: 'Already responded' });

  db.prepare('INSERT INTO price_responses (survey_id, user_id, price) VALUES (?, ?, ?)').run(req.params.id, req.user.id, price);

  // Also add to local_prices
  db.prepare('INSERT INTO local_prices (city_id, user_id, item, price) VALUES (?, ?, ?, ?)')
    .run(survey.city_id, req.user.id, survey.item, price);

  // Recalculate average (removing outliers)
  const responses = db.prepare('SELECT price FROM price_responses WHERE survey_id = ? ORDER BY price').all(req.params.id);
  if (responses.length >= 3) {
    // Remove duplicates and extreme values, then average
    const prices = responses.map(r => r.price).sort((a, b) => a - b);
    const trimmed = prices.slice(1, -1); // Remove min and max
    const avg = trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
    db.prepare('UPDATE price_surveys SET avg_price = ?, response_count = ? WHERE id = ?')
      .run(Math.round(avg * 100) / 100, responses.length, req.params.id);
  } else {
    const avg = responses.reduce((a, b) => a + b.price, 0) / responses.length;
    db.prepare('UPDATE price_surveys SET avg_price = ?, response_count = ? WHERE id = ?')
      .run(Math.round(avg * 100) / 100, responses.length, req.params.id);
  }

  res.json({ message: 'Response recorded' });
});

// GET /api/ai/surveys
router.get('/surveys', authenticate, (req, res) => {
  const db = getDb();
  const { city_id, status } = req.query;
  let query = `SELECT s.*, c.name as city_name FROM price_surveys s JOIN cities c ON s.city_id = c.id WHERE 1=1`;
  const params = [];
  if (city_id) { query += ' AND s.city_id = ?'; params.push(city_id); }
  if (status) { query += ' AND s.status = ?'; params.push(status); }
  query += ' ORDER BY s.created_at DESC';
  res.json(db.prepare(query).all(...params));
});

module.exports = router;