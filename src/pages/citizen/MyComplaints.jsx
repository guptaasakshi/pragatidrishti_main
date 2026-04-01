import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function MyComplaints() {
  const { API_URL } = useAuth();
  const [complaints, setComplaints] = useState([]);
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
      setComplaints(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'OPEN': return <span className="badge badge-warning">Open</span>;
      case 'IN_PROGRESS': return <span className="badge badge-info">In Progress</span>;
      case 'RESOLVED': return <span className="badge badge-success">Resolved</span>;
      default: return <span className="badge badge-neutral">{status}</span>;
    }
  };

  const calculateDays = (dateStr) => {
    const d = new Date(dateStr);
    const diff = Math.floor((new Date() - d) / (1000 * 60 * 60 * 24));
    return diff;
  };

  if (loading) return <div>Loading complaints...</div>;

  return (
    <div className="card">
      <h2 className="card-header">📋 My Complaints Tracker</h2>
      {complaints.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)' }}>You haven't filed any complaints yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Attachment & Location</th>
              <th>Status</th>
              <th>Assigned Officer</th>
              <th>Days Open (Goal: 30)</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {complaints.map(c => {
              const days = calculateDays(c.created_at);
              const overSla = c.status !== 'RESOLVED' && days > 30;
              return (
                <tr key={c.id}>
                  <td style={{ fontWeight: 500 }}>{c.title}</td>
                  <td>{c.category}</td>
                  <td>
                     {c.photo_url || c.latitude ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.8rem' }}>
                           {c.photo_url && <a href={`http://localhost:5000${c.photo_url}`} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-color)' }}>📸 View Photo</a>}
                           {c.latitude && <span style={{ color: 'var(--success-color)' }}>📍 Geo-tagged</span>}
                           {c.geo_verified && <span style={{ fontWeight: 600 }}>{c.geo_verified}</span>}
                        </div>
                     ) : (
                        <span style={{ color: 'var(--text-secondary)' }}>No attachment</span>
                     )}
                  </td>
                  <td>{getStatusBadge(c.status)}</td>
                  <td>{c.assigned_employee_name || 'Pending Assignment'}</td>
                  <td>
                    {c.status === 'RESOLVED' ? (
                      <span style={{ color: 'var(--success-color)' }}>Resolved in {calculateDays(c.created_at) - calculateDays(c.resolved_at)} days</span>
                    ) : (
                      <span style={{ color: overSla ? 'var(--danger-color)' : 'inherit', fontWeight: overSla ? 'bold' : 'normal' }}>
                        {days} days {overSla && '⚠️ SLA Breached'}
                      </span>
                    )}
                  </td>
                  <td>{new Date(c.created_at).toLocaleDateString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
