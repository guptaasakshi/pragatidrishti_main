import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
  const { user, API_URL } = useAuth();
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBoard = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/leaderboard`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setBoard(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBoard();
  }, [API_URL]);

  const myRank = board.findIndex(b => b.contractor_id === user.id);

  if (loading) return <div>Loading leaderboard...</div>;

  return (
    <div>
      <h2 className="page-title">🏆 Contractor Leaderboard</h2>

      {myRank >= 0 && (
        <div className="card" style={{ background: 'linear-gradient(135deg, #1e3a5f, #2563eb)', color: 'white', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Your Current Rank</div>
              <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>#{myRank + 1}</div>
              <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>out of {board.length} contractors</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Avg Rating</div>
              <div style={{ fontSize: '2rem', fontWeight: 700 }}>{board[myRank]?.avg_rating?.toFixed(1) || 'New'} ⭐</div>
              <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>{board[myRank]?.projects_completed || 0} Projects Completed</div>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <h3 className="card-header" style={{ marginBottom: '1.5rem' }}>All Contractors Ranking</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--bg-color)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Rank</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Contractor</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Specialization</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>City</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Completed</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Rating</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>On-Time %</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Total Value</th>
            </tr>
          </thead>
          <tbody>
            {board.map((contractor, idx) => {
              const isMe = contractor.contractor_id === user.id;
              return (
                <tr
                  key={contractor.contractor_id}
                  style={{
                    background: isMe ? '#eff6ff' : 'transparent',
                    borderBottom: '1px solid var(--border-color)',
                    fontWeight: isMe ? 600 : 400,
                    transition: 'background 0.15s'
                  }}
                >
                  <td style={{ padding: '1rem', fontSize: '1.25rem' }}>
                    {idx < 3 ? MEDALS[idx] : `#${idx + 1}`}
                    {isMe && <span style={{ fontSize: '0.7rem', marginLeft: '6px', color: 'var(--primary-color)' }}>(You)</span>}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: 600 }}>{contractor.contractor_name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{contractor.email}</div>
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{contractor.specialization || '—'}</td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>📍 {contractor.city_name || '—'}</td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{ background: 'var(--success-color)', color: 'white', borderRadius: '99px', padding: '0.2rem 0.75rem', fontSize: '0.875rem' }}>
                      {contractor.projects_completed}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center', color: 'var(--warning-color)', fontWeight: 700 }}>
                    {contractor.avg_rating ? `${contractor.avg_rating.toFixed(1)} ⭐` : '—'}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <div style={{ flex: 1, maxWidth: '80px', background: '#e2e8f0', borderRadius: '99px', height: '6px', overflow: 'hidden' }}>
                        <div style={{ width: `${contractor.on_time_pct || 0}%`, background: 'var(--success-color)', height: '100%' }} />
                      </div>
                      <span style={{ fontSize: '0.875rem' }}>{contractor.on_time_pct ? `${Math.round(contractor.on_time_pct)}%` : '—'}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 600 }}>
                    ₹{contractor.total_value ? `${(contractor.total_value / 10000000).toFixed(2)} Cr` : '0'}
                  </td>
                </tr>
              );
            })}
            {board.length === 0 && (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                  No leaderboard data yet. Complete projects to appear here.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
