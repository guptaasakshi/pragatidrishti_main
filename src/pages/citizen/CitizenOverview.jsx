import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

export default function CitizenOverview() {
  const { user, API_URL } = useAuth();
  const [stats, setStats] = useState({ complaints: 0, projects: 0 });
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [surveyInput, setSurveyInput] = useState({}); // { surveyId: priceValue }
  const [surveyStatus, setSurveyStatus] = useState({}); // { surveyId: 'submitting'|'done'|'error' }

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [compRes, projRes, survRes] = await Promise.all([
        fetch(`${API_URL}/complaints`, { headers }),
        fetch(`${API_URL}/projects?city_id=${user.city_id}`, { headers }),
        fetch(`${API_URL}/ai/surveys?city_id=${user.city_id}&status=ACTIVE`, { headers })
      ]);

      const complaints = await compRes.json();
      const projects = await projRes.json();
      const activeSurveys = await survRes.json();

      setStats({ complaints: complaints.length, projects: projects.length });
      setSurveys(activeSurveys);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [API_URL, user.city_id]);

  const submitSurveyResponse = async (surveyId) => {
    const price = parseFloat(surveyInput[surveyId]);
    if (!price || price <= 0) return;
    setSurveyStatus(s => ({ ...s, [surveyId]: 'submitting' }));
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/ai/survey/${surveyId}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ price })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed');
      }
      setSurveyStatus(s => ({ ...s, [surveyId]: 'done' }));
    } catch (err) {
      setSurveyStatus(s => ({ ...s, [surveyId]: err.message }));
    }
  };

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div>
      <h2 className="page-title">Welcome back, {user.name} 👋</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-title">My Complaints</div>
          <div className="stat-value">{stats.complaints}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Active Projects in {user.city_name}</div>
          <div className="stat-value">{stats.projects}</div>
        </div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card">
          <h3 className="card-header" style={{ marginBottom: '1rem' }}>Quick Actions</h3>
          <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}>
            <Link to="/citizen/complain" className="btn-primary" style={{ textAlign: 'center' }}>
              📝 File a Complaint
            </Link>
            <Link to="/citizen/chat" className="btn-outline" style={{ textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              🤖 Pragati AI Chat
            </Link>
            <Link to="/citizen/feedback" className="btn-outline" style={{ textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gridColumn: '1 / -1' }}>
              ⭐ Rate Projects
            </Link>
          </div>
        </div>

        <div className="card">
          <h3 className="card-header" style={{ marginBottom: '1rem' }}>Price Surveys 📋</h3>
          {surveys.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No active surveys in your area right now.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {surveys.map(s => (
                <div key={s.id} style={{ padding: '1rem', background: 'var(--bg-color)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontWeight: 500, marginBottom: '0.5rem' }}>
                    💬 What is the current price of <strong>{s.item}</strong>?
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                    Help our AI verify contractor costs • {s.response_count || 0} responses
                  </div>

                  {surveyStatus[s.id] === 'done' ? (
                    <div style={{ color: 'var(--success-color)', fontWeight: 600, fontSize: '0.875rem' }}>
                      ✅ Response submitted! Thank you.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <div style={{ position: 'relative', flex: 1 }}>
                        <span style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>₹</span>
                        <input
                          type="number"
                          min="1"
                          placeholder="Enter price..."
                          value={surveyInput[s.id] || ''}
                          onChange={e => setSurveyInput(prev => ({ ...prev, [s.id]: e.target.value }))}
                          style={{ paddingLeft: '1.75rem', padding: '0.5rem 0.5rem 0.5rem 1.75rem', width: '100%', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                          disabled={surveyStatus[s.id] === 'submitting'}
                        />
                      </div>
                      <button
                        className="btn-primary"
                        style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                        disabled={!surveyInput[s.id] || surveyStatus[s.id] === 'submitting'}
                        onClick={() => submitSurveyResponse(s.id)}
                      >
                        {surveyStatus[s.id] === 'submitting' ? '...' : 'Submit'}
                      </button>
                    </div>
                  )}
                  {surveyStatus[s.id] && surveyStatus[s.id] !== 'done' && surveyStatus[s.id] !== 'submitting' && (
                    <div style={{ color: 'var(--danger-color)', fontSize: '0.8rem', marginTop: '0.25rem' }}>{surveyStatus[s.id]}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


