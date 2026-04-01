import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

export default function ContractorOverview() {
  const { user, API_URL } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const [stats, setStats] = useState({ 
    activeProjects: 0, 
    pendingBids: 0,
    rank: '-',
    rating: '-'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const [projRes, bidsRes, lbRes] = await Promise.all([
          fetch(`${API_URL}/projects`, { headers }),
          fetch(`${API_URL}/bids/my`, { headers }),
          fetch(`${API_URL}/leaderboard`, { headers })
        ]);

        const projects = await projRes.json();
        const bids = await bidsRes.json();
        const board = await lbRes.json();

        const myActive = projects.filter(p => p.assigned_contractor_id === user.id && ['ASSIGNED', 'IN_PROGRESS'].includes(p.status));
        const myPendingBids = bids.filter(b => b.status === 'PENDING');
        const myRank = board.findIndex(b => b.contractor_id === user.id) + 1;
        const myData = board.find(b => b.contractor_id === user.id);

        setStats({
          activeProjects: myActive.length,
          pendingBids: myPendingBids.length,
          rank: myRank > 0 ? `#${myRank}` : 'Unranked',
          rating: myData?.avg_rating ? `${myData.avg_rating.toFixed(1)} ⭐` : 'New'
        });
        setLeaderboard(board.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [API_URL, user.id]);

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div>
      <h2 className="page-title">Contractor Dashboard</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-title">My Active Projects</div>
          <div className="stat-value">{stats.activeProjects}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Pending Bids</div>
          <div className="stat-value">{stats.pendingBids}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">City Ranking</div>
          <div className="stat-value" style={{ color: 'var(--primary-color)' }}>{stats.rank}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Public Rating</div>
          <div className="stat-value" style={{ color: 'var(--warning-color)' }}>{stats.rating}</div>
        </div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0 }}>Discover Projects in {user.city_name}</h3>
            <Link to="/contractor/projects" className="btn-outline">View All Open Bids</Link>
          </div>
          <p style={{ color: 'var(--text-secondary)' }}>
            We use a blind-bidding system to ensure fair competition. You only get one chance to submit your most competitive price.
          </p>
        </div>

        <div className="card">
          <h3 className="card-header" style={{ marginBottom: '1rem' }}>🏆 Top Leaderboard</h3>
          <table style={{ fontSize: '0.875rem' }}>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Contractor</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((lb, idx) => (
                <tr key={lb.contractor_id} style={{ background: lb.contractor_id === user.id ? '#eff6ff' : 'transparent' }}>
                  <td style={{ fontWeight: 600 }}>#{idx + 1}</td>
                  <td>{lb.contractor_name} {lb.contractor_id === user.id && '(You)'}</td>
                  <td style={{ color: 'var(--warning-color)', fontWeight: 600 }}>{lb.avg_rating.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
