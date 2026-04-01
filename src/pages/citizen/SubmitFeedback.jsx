import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const STARS = [1, 2, 3, 4, 5];

export default function SubmitFeedback() {
  const { user, API_URL } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/projects?city_id=${user.city_id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        // Only show projects that are in-progress or completed
        setProjects(data.filter(p => ['IN_PROGRESS', 'COMPLETED', 'ASSIGNED'].includes(p.status)));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [API_URL, user.city_id]);

  const submitFeedback = async (projectId) => {
    if (!rating) return setError('Please select a star rating.');
    setError('');
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ project_id: projectId, rating, comment })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSubmitted(prev => ({ ...prev, [projectId]: true }));
      setSelected(null);
      setRating(0);
      setComment('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const statusColor = {
    IN_PROGRESS: 'var(--primary-color)',
    COMPLETED: 'var(--success-color)',
    ASSIGNED: 'var(--warning-color)'
  };

  if (loading) return <div>Loading projects...</div>;

  return (
    <div>
      <h2 className="page-title">⭐ Submit Project Feedback</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
        Rate ongoing and completed infrastructure projects in {user.city_name}. Your feedback helps improve contractor performance scoring.
      </p>

      {projects.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          No active or completed projects in your area yet.
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {projects.map(project => (
          <div key={project.id} className="card" style={{ border: selected === project.id ? '2px solid var(--primary-color)' : undefined }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>{project.title}</h3>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'white', background: statusColor[project.status], padding: '0.15rem 0.6rem', borderRadius: '99px' }}>
                    {project.status.replace('_', ' ')}
                  </span>
                </div>
                {project.contractor_name && (
                  <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    🏗️ Contractor: {project.contractor_name}
                  </p>
                )}
              </div>
              {submitted[project.id] ? (
                <span style={{ color: 'var(--success-color)', fontWeight: 600, fontSize: '0.875rem' }}>✅ Submitted</span>
              ) : (
                <button
                  className={selected === project.id ? 'btn-outline' : 'btn-primary'}
                  style={{ width: 'auto', padding: '0.5rem 1.25rem' }}
                  onClick={() => setSelected(selected === project.id ? null : project.id)}
                >
                  {selected === project.id ? 'Cancel' : 'Rate This Project'}
                </button>
              )}
            </div>

            {selected === project.id && !submitted[project.id] && (
              <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                {error && <div className="alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}
                
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Your Rating *</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {STARS.map(s => (
                      <button
                        key={s}
                        onClick={() => setRating(s)}
                        onMouseEnter={() => setHoveredStar(s)}
                        onMouseLeave={() => setHoveredStar(0)}
                        style={{
                          fontSize: '2rem',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '0.25rem',
                          filter: s <= (hoveredStar || rating) ? 'none' : 'grayscale(1)',
                          transition: 'transform 0.1s',
                          transform: s <= (hoveredStar || rating) ? 'scale(1.1)' : 'scale(1)'
                        }}
                      >⭐</button>
                    ))}
                    {rating > 0 && <span style={{ alignSelf: 'center', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{['','Poor','Fair','Good','Very Good','Excellent'][rating]}</span>}
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                  <label>Comment (optional)</label>
                  <textarea
                    rows="3"
                    placeholder="Share your observations about this project's quality, speed, or impact..."
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                  />
                </div>

                <button
                  className="btn-primary"
                  style={{ width: 'auto', padding: '0.75rem 2rem' }}
                  disabled={submitting || rating === 0}
                  onClick={() => submitFeedback(project.id)}
                >
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
