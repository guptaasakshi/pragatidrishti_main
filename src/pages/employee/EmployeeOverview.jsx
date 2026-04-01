import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

export default function EmployeeOverview() {
  const { user, API_URL } = useAuth();
  const [stats, setStats] = useState({ 
    total: 0, 
    open: 0,
    resolved: 0,
    slaBreached: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/complaints`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      
      let breached = 0;
      data.forEach(c => {
        if (c.status !== 'RESOLVED' && c.status !== 'CLOSED') {
          const days = Math.floor((new Date() - new Date(c.created_at)) / (1000 * 60 * 60 * 24));
          if (days > 30) breached++;
        }
      });

      setStats({
        total: data.length,
        open: data.filter(c => ['OPEN', 'IN_PROGRESS'].includes(c.status)).length,
        resolved: data.filter(c => ['RESOLVED', 'CLOSED'].includes(c.status)).length,
        slaBreached: breached
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading area stats...</div>;

  return (
    <div>
      <h2 className="page-title">📍 {user.city_name} Area Overview</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        You are the designated grievance officer for <strong>{user.city_name}</strong>. Target complaint resolution time: 30 days.
      </p>
      
      <div className="stats-grid">
        <div className="stat-card" style={{ borderColor: 'var(--primary-color)' }}>
          <div className="stat-title">Open Complaints</div>
          <div className="stat-value">{stats.open}</div>
        </div>
        <div className="stat-card" style={{ borderColor: 'var(--success-color)' }}>
          <div className="stat-title">Resolved (YTD)</div>
          <div className="stat-value">{stats.resolved}</div>
        </div>
        <div className="stat-card" style={{ background: '#fef2f2', borderColor: 'var(--danger-color)' }}>
          <div className="stat-title" style={{ color: 'var(--danger-color)' }}>30-Day SLA Breached</div>
          <div className="stat-value" style={{ color: 'var(--danger-color)' }}>{stats.slaBreached}</div>
        </div>
      </div>

      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        <h3>Ready to process grievances?</h3>
        <p style={{ color: 'var(--text-secondary)', margin: '1rem 0 2rem' }}>
          Check your active queue and respond to citizens. Timely resolution improves your area rating.
        </p>
        <Link to="/employee/complaints" className="btn-primary" style={{ display: 'inline-block', width: 'auto' }}>
          Go to Resolution Queue &rarr;
        </Link>
      </div>
    </div>
  );
}
