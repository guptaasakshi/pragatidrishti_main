import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

export default function AdminOverview() {
  const { API_URL } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) return <div>Loading platform analytics...</div>;

  return (
    <div>
      <h2 className="page-title">⚙️ Master Control Panel</h2>
      
      {stats.pendingUsers > 0 && (
        <div className="card" style={{ background: '#fef2f2', borderColor: 'var(--danger-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ color: 'var(--danger-color)', margin: 0 }}>Action Required: Pending Approvals</h3>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem' }}>{stats.pendingUsers} users are waiting for account verification.</p>
          </div>
          <Link to="/admin/approvals" className="btn-primary" style={{ width: 'auto', background: 'var(--danger-color)' }}>Review Now &rarr;</Link>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-title">Total Active Users</div>
          <div className="stat-value">{stats.totalUsers}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Total Infrastructure Projects</div>
          <div className="stat-value">{stats.totalProjects}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Civic Complaints</div>
          <div className="stat-value">{stats.totalComplaints}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Cities Monitored</div>
          <div className="stat-value">{stats.totalCities}</div>
        </div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card">
          <h3 className="card-header">User Demographics</h3>
          <table>
            <tbody>
              {stats.usersByRole?.map(u => (
                <tr key={u.role}>
                  <td>{u.role.replace('_', ' ')}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>{u.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="card">
          <h3 className="card-header">Project Lifecycle</h3>
          <table>
            <tbody>
              {stats.projectsByStatus?.map(p => (
                <tr key={p.status}>
                  <td>{p.status.replace('_', ' ')}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>{p.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
