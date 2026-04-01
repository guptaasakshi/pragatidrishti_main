import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

export default function GovtOverview() {
  const { API_URL } = useAuth();
  const [data, setData] = useState({ 
    projects: [], 
    aiAlerts: 0 
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [projRes, aiRes] = await Promise.all([
        fetch(`${API_URL}/projects`, { headers }),
        fetch(`${API_URL}/ai/verifications`, { headers })
      ]);

      const projects = await projRes.json();
      const verifs = await aiRes.json();
      
      setData({
        projects,
        bidding: projects.filter(p => p.status === 'BIDDING').length,
        active: projects.filter(p => ['ASSIGNED', 'IN_PROGRESS'].includes(p.status)).length,
        completed: projects.filter(p => p.status === 'COMPLETED').length,
        totalBudget: projects.reduce((sum, p) => sum + p.budget, 0),
        aiAlerts: verifs.filter(v => v.status === 'CRITICAL' || v.status === 'FLAGGED').length
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading government sector data...</div>;

  return (
    <div>
      <h2 className="page-title">🏛️ National Infrastructure Oversight</h2>
      
      {data.aiAlerts > 0 && (
        <div className="card" style={{ background: '#fef2f2', borderColor: 'var(--danger-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem' }}>
          <div>
            <h3 style={{ color: 'var(--danger-color)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>🚨</span> AI Audit Alerts Detected
            </h3>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem' }}>
              <strong>Pragati AI has flagged {data.aiAlerts} projects</strong> for potential cost manipulation or fund discrepancy.
            </p>
          </div>
          <Link to="/government/ai" className="btn-primary" style={{ width: 'auto', background: 'var(--danger-color)' }}>Review AI Audit &rarr;</Link>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-title">Active Development Sites</div>
          <div className="stat-value" style={{ color: 'var(--primary-color)' }}>{data.active}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Projects Accepting Bids</div>
          <div className="stat-value">{data.bidding}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Total Deployed Capital</div>
          <div className="stat-value">₹{(data.totalBudget / 10000000).toFixed(2)} Cr</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Successfully Completed</div>
          <div className="stat-value" style={{ color: 'var(--success-color)' }}>{data.completed}</div>
        </div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Initiate Tender</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Upload new project specifications and open the blind bidding process to contractors nationwide.</p>
          <Link to="/government/upload" className="btn-primary" style={{ display: 'inline-block' }}>Create Project</Link>
        </div>
        
        <div className="card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Review Sealed Bids</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Analyze submitted contractor bids and authorize project commencement transparently.</p>
          <Link to="/government/bids" className="btn-outline" style={{ display: 'inline-block', width: '100%' }}>Manage Bids</Link>
        </div>

        <div className="card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Progress Tracking</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Monitor real-time infrastructure completion updates submitted by assigned contractors.</p>
          <Link to="/government/projects" className="btn-outline" style={{ display: 'inline-block', width: '100%' }}>Track Progress</Link>
        </div>
      </div>
    </div>
  );
}
