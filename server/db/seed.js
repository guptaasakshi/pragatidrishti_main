const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'pragati.db');

// Delete existing DB for clean seed
if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Run schema
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schema);

const hash = bcrypt.hashSync('password123', 10);

// ── Cities ──
const cities = [
  ['Delhi', 'Delhi'], ['Mumbai', 'Maharashtra'], ['Pune', 'Maharashtra'],
  ['Lucknow', 'Uttar Pradesh'], ['Jaipur', 'Rajasthan'], ['Bhopal', 'Madhya Pradesh'],
  ['Chennai', 'Tamil Nadu'], ['Kolkata', 'West Bengal'], ['Bengaluru', 'Karnataka'],
  ['Hyderabad', 'Telangana']
];
const insertCity = db.prepare('INSERT INTO cities (name, state) VALUES (?, ?)');
cities.forEach(c => insertCity.run(...c));

// ── Admin ──
const insertUser = db.prepare(
  'INSERT INTO users (name, email, password, role, city_id, status, phone, specialization) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
);
insertUser.run('Admin', 'admin@pragati.gov.in', hash, 'ADMIN', null, 'APPROVED', '9000000000', null);

// ── Main Government ──
insertUser.run('Main Government Office', 'maingov@pragati.gov.in', hash, 'MAIN_GOVT', null, 'APPROVED', '9000000001', null);

// ── Govt Employees (1 per city) ──
for (let i = 1; i <= 10; i++) {
  insertUser.run(
    `Govt Employee ${cities[i-1][0]}`,
    `employee${i}@gov.pragati.in`,
    hash, 'GOVT_EMPLOYEE', i, 'APPROVED',
    `900000${String(i+1).padStart(4,'0')}`, null
  );
}

// ── Contractors (10) ──
const specializations = [
  'Road Construction', 'Bridge Engineering', 'Building Construction',
  'Water Supply', 'Drainage Systems', 'Electrical Works',
  'Public Parks', 'Highway Construction', 'Dam Construction', 'Railway Infrastructure'
];
for (let i = 1; i <= 10; i++) {
  insertUser.run(
    `Contractor ${i} - ${specializations[i-1].split(' ')[0]}`,
    `contractor${i}@congov.mail.in`,
    hash, 'CONTRACTOR', ((i - 1) % 10) + 1, 'APPROVED',
    `900100${String(i).padStart(4,'0')}`, specializations[i-1]
  );
}

// ── Citizens (5 per city = 50) ──
const firstNames = ['Aarav','Vivaan','Aditya','Sai','Arjun','Diya','Ananya','Priya','Neha','Riya',
  'Rohan','Kabir','Ishaan','Arnav','Krishna','Meera','Pooja','Sneha','Kavya','Lakshmi',
  'Raj','Amit','Vikram','Suresh','Deepak','Sunita','Geeta','Rekha','Seema','Anjali',
  'Manish','Rahul','Karan','Nikhil','Akash','Divya','Shreya','Tanvi','Ritika','Ankita',
  'Varun','Gaurav','Pankaj','Sanjay','Mohit','Pallavi','Swati','Nidhi','Rashmi','Komal'];
for (let cityId = 1; cityId <= 10; cityId++) {
  for (let j = 0; j < 5; j++) {
    const idx = (cityId - 1) * 5 + j;
    const name = firstNames[idx];
    insertUser.run(
      name,
      `${name.toLowerCase()}${cityId}@gmail.com`,
      hash, 'CITIZEN', cityId, 'APPROVED',
      `90050${String(idx).padStart(5,'0')}`, null
    );
  }
}

// ── Projects (2 per city = 20) ──
const projectTemplates = [
  { title: 'National Highway Extension', cat: 'Road', budget: 50000000 },
  { title: 'Public Water Supply Upgrade', cat: 'Water', budget: 15000000 },
  { title: 'Smart City LED Street Lighting', cat: 'Electrical', budget: 8000000 },
  { title: 'Community Park Development', cat: 'Parks', budget: 5000000 },
  { title: 'Underground Drainage System', cat: 'Drainage', budget: 25000000 },
  { title: 'Government School Renovation', cat: 'Building', budget: 12000000 },
  { title: 'Flyover Bridge Construction', cat: 'Bridge', budget: 80000000 },
  { title: 'Public Hospital Wing Extension', cat: 'Building', budget: 35000000 },
  { title: 'City Bus Stand Modernization', cat: 'Building', budget: 18000000 },
  { title: 'River Embankment Strengthening', cat: 'Dam', budget: 60000000 },
  { title: 'Affordable Housing Complex', cat: 'Building', budget: 45000000 },
  { title: 'Rural Road Connectivity', cat: 'Road', budget: 20000000 },
  { title: 'Solar Power Grid Installation', cat: 'Electrical', budget: 30000000 },
  { title: 'Sewage Treatment Plant', cat: 'Water', budget: 40000000 },
  { title: 'Multi-Level Parking Structure', cat: 'Building', budget: 22000000 },
  { title: 'Railway Over-Bridge', cat: 'Bridge', budget: 55000000 },
  { title: 'City Lake Beautification', cat: 'Parks', budget: 7000000 },
  { title: 'Storm Water Drain Network', cat: 'Drainage', budget: 16000000 },
  { title: 'Primary Health Center', cat: 'Building', budget: 10000000 },
  { title: 'District Court Complex', cat: 'Building', budget: 28000000 }
];

const insertProject = db.prepare(
  `INSERT INTO projects (title, description, city_id, budget, start_date, end_date, bid_deadline, status, category, created_by)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);

const govtUserId = 2; // maingov
const statuses = ['BIDDING', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED'];

for (let i = 0; i < 20; i++) {
  const t = projectTemplates[i];
  const cityId = (i % 10) + 1;
  const status = statuses[i % 4];
  const startDate = '2026-01-15';
  const endDate = '2026-12-31';
  const bidDeadline = status === 'BIDDING' ? '2026-04-30' : '2026-02-15';
  
  insertProject.run(
    `${t.title} - ${cities[cityId-1][0]}`,
    `${t.title} project in ${cities[cityId-1][0]}, ${cities[cityId-1][1]}. Government-funded infrastructure development.`,
    cityId, t.budget, startDate, endDate, bidDeadline,
    status, t.cat, govtUserId
  );

  // Assign contractor for non-BIDDING projects  
  if (status !== 'BIDDING') {
    const contractorId = 13 + (i % 10); // contractor user IDs start at 13
    db.prepare('UPDATE projects SET assigned_contractor_id = ? WHERE id = ?').run(contractorId, i + 1);
    
    // Add a bid for assigned projects
    db.prepare('INSERT INTO bids (project_id, contractor_id, amount, breakdown, status) VALUES (?, ?, ?, ?, ?)')
      .run(i + 1, contractorId, t.budget * 0.92, JSON.stringify({ labor: 30, materials: 50, equipment: 15, overhead: 5 }), 'APPROVED');
    
    // Add contractor stats
    if (status === 'COMPLETED') {
      db.prepare(`INSERT OR REPLACE INTO contractor_stats (contractor_id, projects_completed, avg_rating, total_value, on_time_pct) 
        VALUES (?, COALESCE((SELECT projects_completed FROM contractor_stats WHERE contractor_id = ?), 0) + 1, ?, ?, ?)`)
        .run(contractorId, contractorId, 3.5 + Math.random() * 1.5, t.budget * 0.92, 70 + Math.random() * 30);
    }
  }

  // Progress updates for IN_PROGRESS and COMPLETED
  if (status === 'IN_PROGRESS' || status === 'COMPLETED') {
    const pcts = status === 'COMPLETED' ? [25, 50, 75, 100] : [25, 50];
    const contractorId = 13 + (i % 10);
    pcts.forEach(pct => {
      db.prepare('INSERT INTO project_progress (project_id, contractor_id, percentage, description) VALUES (?, ?, ?, ?)')
        .run(i + 1, contractorId, pct, `${pct}% milestone reached. Work progressing as planned.`);
    });
  }
}

// ── Sample Complaints ──
const complaintCategories = ['Road', 'Water', 'Electricity', 'Sanitation', 'Public Safety', 'Noise', 'Encroachment', 'Drainage'];
const insertComplaint = db.prepare(
  'INSERT INTO complaints (user_id, city_id, category, title, description, status, assigned_employee_id) VALUES (?, ?, ?, ?, ?, ?, ?)'
);
for (let cityId = 1; cityId <= 10; cityId++) {
  const citizenStart = 23 + (cityId - 1) * 5; // first citizen of this city
  const empId = 3 + (cityId - 1); // govt employee for this city
  
  // 2 complaints per city
  const cat1 = complaintCategories[(cityId - 1) % 8];
  insertComplaint.run(citizenStart, cityId, cat1, 
    `${cat1} issue in ${cities[cityId-1][0]}`,
    `There is a major ${cat1.toLowerCase()} problem in our area that needs immediate attention.`,
    cityId % 3 === 0 ? 'RESOLVED' : 'OPEN', empId);
  
  const cat2 = complaintCategories[(cityId) % 8];
  insertComplaint.run(citizenStart + 1, cityId, cat2,
    `${cat2} complaint in ${cities[cityId-1][0]}`,
    `Requesting resolution of ${cat2.toLowerCase()} issue in our locality.`,
    'IN_PROGRESS', empId);
}

// ── Sample AI Verifications ──
for (let i = 0; i < 5; i++) {
  const projId = (i * 4) + 4; // completed projects
  const proj = projectTemplates[projId - 1];
  if (!proj) continue;
  const aiCost = proj.budget * (0.85 + Math.random() * 0.1);
  const contractorCost = proj.budget * 0.92;
  const disc = ((contractorCost - aiCost) / aiCost * 100);
  db.prepare('INSERT INTO ai_verifications (project_id, ai_estimated_cost, contractor_claimed_cost, discrepancy_pct, details, status) VALUES (?, ?, ?, ?, ?, ?)')
    .run(projId, Math.round(aiCost), Math.round(contractorCost), Math.round(disc * 100) / 100,
      JSON.stringify({ cement: { ai: Math.round(aiCost*0.3), contractor: Math.round(contractorCost*0.32) }, steel: { ai: Math.round(aiCost*0.25), contractor: Math.round(contractorCost*0.28) }, labor: { ai: Math.round(aiCost*0.3), contractor: Math.round(contractorCost*0.28) } }),
      disc > 15 ? 'CRITICAL' : disc > 5 ? 'FLAGGED' : 'OK');
}

// ── Sample Notifications ──
const insertNotif = db.prepare('INSERT INTO notifications (user_id, type, title, message, data) VALUES (?, ?, ?, ?, ?)');
insertNotif.run(2, 'PROJECT', 'New Project Created', 'National Highway Extension - Delhi has been created', JSON.stringify({ projectId: 1 }));
insertNotif.run(13, 'BID', 'Bid Approved', 'Your bid for Public Water Supply Upgrade has been approved', JSON.stringify({ projectId: 2, bidId: 1 }));

db.close();
console.log('✅ Database seeded successfully!');
console.log('📊 Created: 10 cities, 72 users, 20 projects, 20 complaints, 5 AI verifications');
