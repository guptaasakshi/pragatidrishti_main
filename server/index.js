require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const projectRoutes = require('./routes/projects');
const bidRoutes = require('./routes/bids');
const complaintRoutes = require('./routes/complaints');
const aiRoutes = require('./routes/ai');
const progressRoutes = require('./routes/progress');
const leaderboardRoutes = require('./routes/leaderboard');
const notificationRoutes = require('./routes/notifications');
const feedbackRoutes = require('./routes/feedback');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'] }));
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/bids', bidRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/feedback', feedbackRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '2.0.0' });
});

// Public Live Map Data
app.get('/api/public/map-data', (req, res) => {
  try {
    const db = require('./db/connection').getDb();
    const data = db.prepare(`SELECT c.name as city_name, COUNT(p.id) as live_projects 
      FROM projects p JOIN cities c ON p.city_id = c.id 
      WHERE p.status != 'COMPLETED' 
      GROUP BY c.id`).all();
    res.json(data);
  } catch(err) {
    res.json([]);
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🚀 Pragati 2.0 Server running on http://localhost:${PORT}`);
  console.log(`📋 API endpoints ready at http://localhost:${PORT}/api`);
});
