import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function ResolveComplaints() {
  const { API_URL } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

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
      case 'CLOSED': return <span className="badge badge-neutral">Closed</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  const calculateDays = (dateStr) => {
    const d = new Date(dateStr);
    return Math.floor((new Date() - d) / (1000 * 60 * 60 * 24));
  };

  const submitUpdate = async (e, id) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/complaints/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(updateForm)
      });
      if (!res.ok) throw new Error(await res.text());
      alert('Citizen notified successfully!');
      setUpdateForm({ status: '', message: '' });
      setExpanded(null);
      fetchComplaints();
    } catch (err) {
      alert(err.message);
    }
    setSubmitting(false);
  };

  if (loading) return <div>Loading your assigned complaints...</div>;

  return (
    <div>
      <h2 className="page-title">📋 30-Day Grievance Resolution Queue</h2>
      
      {complaints.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)' }}>No active complaints assigned to you.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {complaints.filter(c => c.status !== 'CLOSED').map(c => {
            const daysOpen = calculateDays(c.created_at);
            const isBreached = daysOpen > 30 && c.status !== 'RESOLVED';
            const isExpanded = expanded === c.id;

            return (
              <div key={c.id} className="card" style={{ marginBottom: 0, borderLeft: isBreached ? '4px solid var(--danger-color)' : '4px solid var(--primary-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem 0' }}>{c.title} {isBreached && '⚠️'}</h3>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', gap: '1rem' }}>
                      <span>Citizen: <strong>{c.citizen_name}</strong></span>
                      <span>Category: <strong>{c.category}</strong></span>
                      <span style={{ color: isBreached ? 'var(--danger-color)' : 'inherit', fontWeight: isBreached ? 600 : 'normal' }}>
                        Time: {daysOpen} / 30 Days
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {getStatusBadge(c.status)}
                    <button onClick={() => setExpanded(isExpanded ? null : c.id)} className="btn-outline">
                      {isExpanded ? 'Hide' : 'Resolve Action'}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                    <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                      <strong style={{ display: 'block', marginBottom: '0.5rem' }}>Citizen Description:</strong>
                      {c.description}
                    </div>

                    {(c.photo_url || c.latitude) && (
                      <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
                        {c.photo_url && (
                          <div style={{ flex: '0 0 200px' }}>
                            <strong style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Attached Photo:</strong>
                            <img src={`http://localhost:5000${c.photo_url}`} alt="Complaint attachment" style={{ width: '100%', borderRadius: 'var(--radius-md)', objectFit: 'cover' }} />
                          </div>
                        )}
                        <div style={{ flex: 1 }}>
                          <strong style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Location Data:</strong>
                          <div style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                            <strong>Geo-tag:</strong> {c.latitude ? `${c.latitude.toFixed(6)}, ${c.longitude.toFixed(6)}` : 'N/A'}
                          </div>
                          <div>
                            <strong>Verification:</strong> 
                            <span style={{ 
                              marginLeft: '0.5rem',
                              padding: '0.1rem 0.5rem', 
                              borderRadius: '4px', 
                              fontSize: '0.75rem', 
                              fontWeight: 700,
                              background: c.geo_verified === 'VERIFIED' ? 'var(--success-color)' : 'var(--warning-color)',
                              color: 'white'
                            }}>
                              {c.geo_verified || 'PENDING'}
                            </span>
                          </div>
                          <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            <a href={`https://www.google.com/maps/search/?api=1&query=${c.latitude},${c.longitude}`} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-color)', textDecoration: 'underline' }}>
                              View on Google Maps
                            </a>
                          </div>
                        </div>
                      </div>
                    )}

                    <form onSubmit={(e) => submitUpdate(e, c.id)}>
                      <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label>Update Status to Citizen</label>
                        <select 
                          value={updateForm.status} 
                          onChange={e => setUpdateForm({...updateForm, status: e.target.value})}
                          style={{ WebkitAppearance: 'none' }}
                        >
                          <option value="">Keep Current Status ({c.status})</option>
                          <option value="IN_PROGRESS">Acknowledge & Mark In Progress</option>
                          <option value="RESOLVED">Mark as Resolved (Fixed)</option>
                          <option value="CLOSED">Reject / Close Issue</option>
                        </select>
                      </div>

                      <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                        <label>Official Response Message (Citizen will receive this notification)</label>
                        <textarea 
                          rows="3" 
                          required 
                          value={updateForm.message}
                          onChange={e => setUpdateForm({...updateForm, message: e.target.value})}
                          placeholder="Provide detailed update on action taken or timeline for resolution..."
                        ></textarea>
                      </div>

                      <button type="submit" className="btn-primary" disabled={submitting}>
                        {submitting ? 'Sending...' : 'Send Official Response'}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
