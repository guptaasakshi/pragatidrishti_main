import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function ActiveProjects() {
  const { user, API_URL } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ show: false, projectId: null, rating: 5, comment: '' });
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/projects?city_id=${user.city_id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setProjects(data.filter(p => !['BIDDING', 'ON_HOLD'].includes(p.status)));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'IN_PROGRESS': return <span className="badge badge-info">In Progress</span>;
      case 'COMPLETED': return <span className="badge badge-success">Completed</span>;
      case 'ASSIGNED': return <span className="badge badge-warning">Assigned</span>;
      default: return <span className="badge badge-neutral">{status}</span>;
    }
  };

  const submitFeedback = async () => {
    setSubmittingFeedback(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ project_id: feedback.projectId, rating: feedback.rating, comment: feedback.comment })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      alert('Feedback submitted successfully. Thank you!');
      setFeedback({ show: false, projectId: null, rating: 5, comment: '' });
    } catch (err) {
      alert(err.message);
    }
    setSubmittingFeedback(false);
  };

  if (loading) return <div>Loading active projects...</div>;

  return (
    <div>
      <h2 className="page-title">🏗️ Ongoing Projects in {user.city_name}</h2>
      
      {projects.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)' }}>No active projects in your area currently.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
          {projects.map(p => (
            <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{p.title}</h3>
                {getStatusBadge(p.status)}
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem', flex: 1 }}>{p.description}</p>
              
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Budget</span>
                  <span style={{ fontWeight: 600 }}>₹{(p.budget / 10000000).toFixed(2)} Cr</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Contractor</span>
                  <span style={{ fontWeight: 600 }}>{p.contractor_name}</span>
                </div>
                
                {p.status === 'IN_PROGRESS' || p.status === 'COMPLETED' ? (
                  <button 
                    onClick={() => setFeedback({ show: true, projectId: p.id, rating: 5, comment: '' })}
                    className="btn-outline" 
                    style={{ width: '100%' }}
                  >
                    ⭐ Provide Feedback
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Feedback Modal Overlay */}
      {feedback.show && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: '100%', maxWidth: '450px' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Rate Contractor Performance</h3>
            
            <div className="form-group">
              <label>Stars (1 to 5)</label>
              <div style={{ display: 'flex', gap: '0.5rem', fontSize: '2rem', cursor: 'pointer' }} 
                   onMouseLeave={() => setFeedback(prev => ({...prev}))}>
                {[1,2,3,4,5].map(star => (
                  <span 
                    key={star} 
                    onClick={() => setFeedback(prev => ({...prev, rating: star}))}
                    style={{ color: star <= feedback.rating ? '#eab308' : '#e2e8f0' }}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Public Comment (Optional)</label>
              <textarea 
                rows="3" 
                value={feedback.comment}
                onChange={e => setFeedback(prev => ({...prev, comment: e.target.value}))}
                placeholder="Share your thoughts on the project site management, speed, blockades etc."
              ></textarea>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={() => setFeedback({ show: false, projectId: null, rating: 5, comment: '' })} className="btn-outline" style={{ flex: 1, color: 'var(--text-main)', borderColor: 'var(--border-color)' }}>Cancel</button>
              <button onClick={submitFeedback} className="btn-primary" style={{ flex: 1 }} disabled={submittingFeedback}>
                {submittingFeedback ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
