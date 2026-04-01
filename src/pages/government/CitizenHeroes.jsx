import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const MEDALS = ['🥇', '🥈', '🥉'];

function getHeroTitle(score) {
  if (score >= 20) return { label: '🦸 Civic Champion', color: '#7c3aed', bg: '#f5f3ff' };
  if (score >= 10) return { label: '⭐ Active Guardian', color: '#d97706', bg: '#fffbeb' };
  if (score >= 5) return { label: '🌱 Rising Voice', color: '#059669', bg: '#ecfdf5' };
  return { label: '🤝 Contributor', color: '#6b7280', bg: '#f9fafb' };
}

export default function CitizenHeroes() {
  const { API_URL } = useAuth();
  const [heroes, setHeroes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('engagement_score');

  useEffect(() => {
    const fetchHeroes = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/leaderboard/citizen-heroes`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setHeroes(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHeroes();
  }, [API_URL]);

  const sorted = [...heroes].sort((a, b) => {
    if (sortBy === 'complaints_filed') return b.complaints_filed - a.complaints_filed;
    if (sortBy === 'feedbacks_given') return b.feedbacks_given - a.feedbacks_given;
    if (sortBy === 'survey_responses') return b.survey_responses - a.survey_responses;
    return b.engagement_score - a.engagement_score;
  });

  // Stats
  const totalEngaged = heroes.length;
  const totalComplaints = heroes.reduce((s, h) => s + h.complaints_filed, 0);
  const totalResolved = heroes.reduce((s, h) => s + h.complaints_resolved, 0);
  const totalSurveys = heroes.reduce((s, h) => s + h.survey_responses, 0);

  if (loading) return <div>Loading citizen engagement data...</div>;

  return (
    <div>
      <h2 className="page-title">🦸 Citizen Heroes — Civic Engagement Board</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
        Recognizing citizens who actively contribute to public accountability through <strong>complaints, feedback</strong>, and <strong>crowdsourced price surveys</strong>. Higher engagement earns hero titles!
      </p>

      {/* Summary stats */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div className="stat-title">Active Citizens</div>
          <div className="stat-value" style={{ color: 'var(--primary-color)' }}>{totalEngaged}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Complaints Filed</div>
          <div className="stat-value" style={{ color: 'var(--danger-color)' }}>{totalComplaints}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Issues Resolved</div>
          <div className="stat-value" style={{ color: 'var(--success-color)' }}>{totalResolved}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Survey Contributions</div>
          <div className="stat-value" style={{ color: '#7c3aed' }}>{totalSurveys}</div>
        </div>
      </div>

      {/* Sort bar */}
      <div className="card" style={{ display: 'flex', gap: '0.75rem', padding: '1rem 1.25rem', marginBottom: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Sort by:</span>
        {[
          { key: 'engagement_score', label: '🏆 Overall Score' },
          { key: 'complaints_filed', label: '📢 Most Complaints' },
          { key: 'feedbacks_given', label: '💬 Most Feedback' },
          { key: 'survey_responses', label: '📊 Most Surveys' }
        ].map(s => (
          <button
            key={s.key}
            onClick={() => setSortBy(s.key)}
            style={{
              padding: '0.4rem 1rem',
              borderRadius: '99px',
              border: sortBy === s.key ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
              background: sortBy === s.key ? 'var(--primary-color)' : 'transparent',
              color: sortBy === s.key ? 'white' : 'var(--text-primary)',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 600,
              transition: 'all 0.2s'
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Top 3 heroes podium */}
      {sorted.length >= 3 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          {sorted.slice(0, 3).map((hero, idx) => {
            const title = getHeroTitle(hero.engagement_score);
            return (
              <div key={hero.id} className="card" style={{
                textAlign: 'center',
                padding: '2rem 1.5rem',
                border: `2px solid ${idx === 0 ? '#fbbf24' : idx === 1 ? '#9ca3af' : '#d97706'}`,
                background: idx === 0 ? 'linear-gradient(135deg, #fffbeb, #fef3c7)' : 'white',
                transform: idx === 0 ? 'scale(1.02)' : 'none',
                transition: 'transform 0.2s'
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{MEDALS[idx]}</div>
                <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.1rem' }}>{hero.name}</h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                  📍 {hero.city_name || 'Unknown'}
                </div>
                <span style={{
                  display: 'inline-block',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '99px',
                  background: title.bg,
                  color: title.color,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  border: `1px solid ${title.color}20`,
                  marginBottom: '1rem'
                }}>
                  {title.label}
                </span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', fontSize: '0.8rem' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--danger-color)' }}>{hero.complaints_filed}</div>
                    <div style={{ color: 'var(--text-secondary)' }}>Complaints</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--primary-color)' }}>{hero.feedbacks_given}</div>
                    <div style={{ color: 'var(--text-secondary)' }}>Feedback</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.25rem', color: '#7c3aed' }}>{hero.survey_responses}</div>
                    <div style={{ color: 'var(--text-secondary)' }}>Surveys</div>
                  </div>
                </div>
                <div style={{ marginTop: '0.75rem', fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-color)' }}>
                  {hero.engagement_score} pts
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full table */}
      <div className="card">
        <h3 className="card-header" style={{ marginBottom: '1rem' }}>All Citizen Rankings</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--bg-color)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Rank</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Citizen</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Title</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>City</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Complaints Filed</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Resolved</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Feedback Given</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Survey Responses</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Engagement Score</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((hero, idx) => {
              const title = getHeroTitle(hero.engagement_score);
              return (
                <tr
                  key={hero.id}
                  style={{
                    borderBottom: '1px solid var(--border-color)',
                    transition: 'background 0.15s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f0f4ff'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '1rem', fontSize: '1.25rem', fontWeight: 700 }}>
                    {idx < 3 ? MEDALS[idx] : `#${idx + 1}`}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: 600 }}>{hero.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{hero.email}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '0.2rem 0.65rem',
                      borderRadius: '99px',
                      background: title.bg,
                      color: title.color,
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      border: `1px solid ${title.color}20`
                    }}>
                      {title.label}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>📍 {hero.city_name || '—'}</td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{
                      background: hero.complaints_filed > 0 ? 'var(--danger-color)' : '#94a3b8',
                      color: 'white',
                      borderRadius: '99px',
                      padding: '0.2rem 0.75rem',
                      fontSize: '0.875rem',
                      fontWeight: 600
                    }}>
                      {hero.complaints_filed}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{
                      color: hero.complaints_resolved > 0 ? 'var(--success-color)' : 'var(--text-secondary)',
                      fontWeight: 600
                    }}>
                      {hero.complaints_resolved} ✓
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center', fontWeight: 600, color: 'var(--primary-color)' }}>
                    {hero.feedbacks_given}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center', fontWeight: 600, color: '#7c3aed' }}>
                    {hero.survey_responses}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
                      border: '1px solid #93c5fd',
                      borderRadius: '99px',
                      padding: '0.3rem 0.85rem',
                      fontWeight: 800,
                      fontSize: '0.9rem',
                      color: 'var(--primary-color)'
                    }}>
                      {hero.engagement_score}
                    </span>
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                  No civic engagement data yet. Citizens will appear here once they file complaints, give feedback, or respond to surveys.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Scoring explanation */}
      <div className="card" style={{ marginTop: '1.5rem', background: '#f8fafc' }}>
        <h4 style={{ marginBottom: '0.75rem' }}>📐 Engagement Scoring Formula</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', fontSize: '0.875rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ background: 'var(--danger-color)', color: 'white', borderRadius: '4px', padding: '0.15rem 0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>×3</span>
            <span>per Complaint Filed</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ background: 'var(--primary-color)', color: 'white', borderRadius: '4px', padding: '0.15rem 0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>×2</span>
            <span>per Feedback Given</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ background: '#7c3aed', color: 'white', borderRadius: '4px', padding: '0.15rem 0.5rem', fontSize: '0.75rem', fontWeight: 700 }}>×5</span>
            <span>per Survey Response</span>
          </div>
        </div>
      </div>
    </div>
  );
}
