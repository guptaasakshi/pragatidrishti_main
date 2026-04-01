// E2E Backend Testing Script for Pragati 2.0
const fetch = require('node-fetch');

const API_BASE = 'http://localhost:5000/api';

async function runTests() {
  console.log('=== Starting Pragati 2.0 E2E API Tests ===\n');
  
  try {
    // 1. Logic for Login (Admin)
    console.log('[1] Logging in as Admin...');
    let res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@pragati.gov.in', password: 'password123' })
    });
    
    let data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Admin login failed');
    const adminToken = data.token;
    console.log('✅ Admin Login Successful:', data.user.email);

    // 2. Platform Stats
    console.log('\n[2] Fetching Platform Stats...');
    res = await fetch(`${API_BASE}/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const stats = await res.json();
    console.log('✅ Stats Retrieved:', stats.totalUsers, 'Users,', stats.totalProjects, 'Projects');

    // 3. Login as Main Govt
    console.log('\n[3] Logging in as Main Govt (Mumbai)...');
    res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'maingov@pragati.gov.in', password: 'password123' })
    });
    data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Govt login failed');
    const govtToken = data.token;
    const govtUser = data.user;
    console.log('✅ Govt Login Successful:', govtUser.name);

    // 4. Create Project
    console.log('\n[4] Creating New Infrastructure Project...');
    res = await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${govtToken}` },
      body: JSON.stringify({
        title: 'E2E Test Road Construction',
        description: 'Automated test project for API verification',
        budget: 15000000,
        city_id: 2, // Mumbai
        category: 'Road',
        bid_deadline: '2027-12-31',
        start_date: '2028-01-01',
        end_date: '2028-06-01'
      })
    });
    const newProject = await res.json();
    if (!res.ok) throw new Error(newProject.error || 'Project creation failed');
    const projectId = newProject.projectId;
    console.log('✅ Project Created. ID:', projectId);

    // 5. Login as Contractor
    console.log('\n[5] Logging in as Contractor (Mumbai)...');
    res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'contractor2@congov.mail.in', password: 'password123' }) // Mumbai contractor based on seed math (Id 14)
    });
    data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Contractor login failed');
    const contractorToken = data.token;
    console.log('✅ Contractor Login Successful');

    // 6. Submit Blind Bid
    console.log('\n[6] Submitting Blind Bid...');
    res = await fetch(`${API_BASE}/bids/projects/${projectId}/bids`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${contractorToken}` },
      body: JSON.stringify({
        amount: 14500000, // Slightly under budget
        notes: 'Can complete in 5 months using advanced machinery.',
        breakdown: { label: 'Automated' }
      })
    });
    const bid = await res.json();
    if (!res.ok) throw new Error(bid.error || 'Bid submission failed');
    console.log('✅ Bid Submitted. ID:', bid.bidId);

    // 7. Approve Bid (As Govt)
    console.log('\n[7] Approving Bid (Govt)...');
    res = await fetch(`${API_BASE}/bids/${bid.bidId}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${govtToken}` }
    });
    if (!res.ok) throw new Error(await res.text() || 'Bid approval failed');
    console.log('✅ Bid Approved. Project moved to IN_PROGRESS');

    // 8. Log Material (As Contractor)
    console.log('\n[8] Logging Materials for AI Verification (Contractor)...');
    res = await fetch(`${API_BASE}/progress/${projectId}/materials`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${contractorToken}` },
      body: JSON.stringify({
        item: 'cement',
        quantity: 500, // 500 bags
        unit: 'bags',
        unit_price: 450, // Rs 450 per bag
        dimensions: 'Foundation layer 100m x 10m x 0.5m'
      })
    });
    if (!res.ok) throw new Error(await res.text());
    console.log('✅ Materials Logged.');

    // 9. Run AI Verify (As Govt)
    console.log('\n[9] Running AI Cost Verification Engine (Govt)...');
    res = await fetch(`${API_BASE}/ai/verify/${projectId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${govtToken}` }
    });
    const aiResult = await res.json();
    if (!res.ok) throw new Error(aiResult.error || 'AI verification failed');
    console.log('✅ AI Scan Complete. Status:', aiResult.status, '| Variance:', aiResult.discrepancyPct + '%');

    // 10. Login as Citizen
    console.log('\n[10] Logging in as Citizen (Mumbai)...');
    res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'diya2@gmail.com', password: 'password123' }) // Mumbai citizen based on seed logic
    });
    data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Citizen login failed');
    const citizenToken = data.token;
    console.log('✅ Citizen Login Successful');

    // 11. File Complaint
    console.log('\n[11] Filing a civic complaint...');
    res = await fetch(`${API_BASE}/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${citizenToken}` },
      body: JSON.stringify({
        category: 'Road',
        title: 'Pothole near new project',
        description: 'Large pothole developed right next to the new test road site.'
      })
    });
    const complaint = await res.json();
    if (!res.ok) throw new Error(complaint.error || 'Complaint creation failed');
    console.log('✅ Complaint Filed. Auto-assigned to employee ID:', complaint.assigned_to);

    console.log('\n🎉 ALL E2E API TESTS PASSED SUCCESSFULLY! 🎉');

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
  }
}

runTests();
