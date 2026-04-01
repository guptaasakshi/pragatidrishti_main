import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const MEDALS = ['🥇', '🥈', '🥉'];
const TIER_COLORS = {
  platinum: { bg: 'linear-gradient(135deg, #e8eaf6, #c5cae9)', border: '#7986cb', label: '💎 Platinum' },
  gold: { bg: 'linear-gradient(135deg, #fff8e1, #ffe082)', border: '#ffb300', label: '🏅 Gold' },
  silver: { bg: 'linear-gradient(135deg, #f5f5f5, #e0e0e0)', border: '#9e9e9e', label: '🥈 Silver' },
  bronze: { bg: 'linear-gradient(135deg, #efebe9, #d7ccc8)', border: '#8d6e63', label: '🥉 Bronze' },
};

function getTier(contractor) {
  if (contractor.projects_completed >= 5 && contractor.avg_rating >= 4) return 'platinum';
  if (contractor.projects_completed >= 3 && contractor.avg_rating >= 3.5) return 'gold';
  if (contractor.projects_completed >= 2) return 'silver';
  return 'bronze';
}

export default function ContractorRankings() {
  const { API_URL } = useAuth();
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchBoard = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/leaderboard`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setBoard(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBoard();
  }, [API_URL]);

  const filteredBoard = filter === 'all' ? board : board.filter(c => getTier(c) === filter);

  // Stats
  const totalContractors = board.length;
  const avgRating = board.length > 0 ? (board.reduce((s, c) => s + (c.avg_rating || 0), 0) / board.length).toFixed(1) : '0';
  const totalProjectsDone = board.reduce((s, c) => s + (c.projects_completed || 0), 0);
  const totalValue = board.reduce((s, c) => s + (c.total_value || 0), 0);

  if (loading) return <div>Loading contractor performance data...</div>;

  return (
    <div>
      <h2 className="page-title">🏆 Contractor Performance Rankings</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
        Government oversight panel showing all registered contractor performance metrics, project completion rates, and reliability scores.
      </p>

      {/* Summary stats */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div className="stat-title">Total Contractors</div>
          <div className="stat-value" style={{ color: 'var(--primary-color)' }}>{totalContractors}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Avg Performance Rating</div>
          <div className="stat-value" style={{ color: 'var(--warning-color)' }}>{avgRating} ⭐</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Projects Delivered</div>
          <div className="stat-value" style={{ color: 'var(--success-color)' }}>{totalProjectsDone}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Total Contract Value</div>
          <div className="stat-value">₹{(totalValue / 10000000).toFixed(2)} Cr</div>
        </div>
      </div>

      {/* Filter bar */}
      <div className="card" style={{ display: 'flex', gap: '0.75rem', padding: '1rem 1.25rem', marginBottom: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Filter by Tier:</span>
        {['all', 'platinum', 'gold', 'silver', 'bronze'].map(t => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            style={{
              padding: '0.4rem 1rem',
              borderRadius: '99px',
              border: filter === t ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
              background: filter === t ? 'var(--primary-color)' : 'transparent',
              color: filter === t ? 'white' : 'var(--text-primary)',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 600,
              textTransform: 'capitalize',
              transition: 'all 0.2s'
            }}
          >
            {t === 'all' ? '📋 All' : TIER_COLORS[t]?.label || t}
          </button>
        ))}
      </div>

      {/* Leaderboard table */}
      <div className="card">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--bg-color)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Rank</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Contractor</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Tier</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Specialization</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>City</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Projects Done</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Rating</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>On-Time %</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Contract Value</th>
            </tr>
          </thead>
          <tbody>
            {filteredBoard.map((contractor, idx) => {
              const tier = getTier(contractor);
              const tierInfo = TIER_COLORS[tier];
              const globalRank = board.indexOf(contractor);
              return (
                <tr
                  key={contractor.contractor_id}
                  style={{
                    borderBottom: '1px solid var(--border-color)',
                    transition: 'background 0.15s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f0f4ff'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '1rem', fontSize: '1.25rem', fontWeight: 700 }}>
                    {globalRank < 3 ? MEDALS[globalRank] : `#${globalRank + 1}`}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: 600 }}>{contractor.contractor_name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{contractor.email}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '99px',
                      background: tierInfo.bg,
                      border: `1px solid ${tierInfo.border}`,
                      fontSize: '0.75rem',
                      fontWeight: 700
                    }}>
                      {tierInfo.label}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    {contractor.specialization || '—'}
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
                    📍 {contractor.city_name || '—'}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{
                      background: contractor.projects_completed > 0 ? 'var(--success-color)' : '#94a3b8',
                      color: 'white',
                      borderRadius: '99px',
                      padding: '0.2rem 0.75rem',
                      fontSize: '0.875rem',
                      fontWeight: 600
                    }}>
                      {contractor.projects_completed}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center', color: 'var(--warning-color)', fontWeight: 700, fontSize: '1rem' }}>
                    {contractor.avg_rating ? `${contractor.avg_rating.toFixed(1)} ⭐` : '—'}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <div style={{ flex: 1, maxWidth: '80px', background: '#e2e8f0', borderRadius: '99px', height: '8px', overflow: 'hidden' }}>
                        <div style={{
                          width: `${contractor.on_time_pct || 0}%`,
                          background: (contractor.on_time_pct || 0) >= 80 ? 'var(--success-color)' : (contractor.on_time_pct || 0) >= 50 ? 'var(--warning-color)' : 'var(--danger-color)',
                          height: '100%',
                          borderRadius: '99px',
                          transition: 'width 0.5s ease'
                        }} />
                      </div>
                      <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{contractor.on_time_pct ? `${Math.round(contractor.on_time_pct)}%` : '—'}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 600 }}>
                    ₹{contractor.total_value ? `${(contractor.total_value / 10000000).toFixed(2)} Cr` : '0'}
                  </td>
                </tr>
              );
            })}
            {filteredBoard.length === 0 && (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                  No contractors match the selected filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
