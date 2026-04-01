import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

export default function MyBids() {
  const { API_URL } = useAuth();
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBids();
  }, []);

  const fetchBids = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/bids/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setBids(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'PENDING': return <span className="badge badge-warning">Bid Under Review</span>;
      case 'APPROVED': return <span className="badge badge-success">Approved - Project Awarded!</span>;
      case 'REJECTED': return <span className="badge badge-danger">Not Selected</span>;
      default: return <span className="badge badge-neutral">{status}</span>;
    }
  };

  if (loading) return <div>Loading your bids...</div>;

  return (
    <div className="card">
      <h2 className="card-header">📋 Confidential Bid History</h2>
      {bids.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>You haven't submitted any blind bids yet.</p>
          <Link to="/contractor/projects" className="btn-primary" style={{ display: 'inline-block', marginTop: '1rem', width: 'auto' }}>
            Find Projects to Bid On
          </Link>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Project Name</th>
              <th>City</th>
              <th>My Bid Amount</th>
              <th>Diff vs Est. Budget</th>
              <th>Bid Status</th>
              <th>Project Status</th>
              <th>Submitted On</th>
            </tr>
          </thead>
          <tbody>
            {bids.map(b => {
              const estBudget = b.project_budget;
              const diffPct = ((b.amount - estBudget) / estBudget) * 100;
              const isOver = diffPct > 0;
              
              return (
                <tr key={b.id}>
                  <td style={{ fontWeight: 500 }}>{b.project_title}</td>
                  <td>{b.city_name}</td>
                  <td style={{ fontWeight: 600 }}>₹{(b.amount/100000).toFixed(2)} L</td>
                  <td style={{ color: isOver ? 'var(--danger-color)' : 'var(--success-color)' }}>
                    {isOver ? '+' : ''}{diffPct.toFixed(1)}%
                  </td>
                  <td>{getStatusBadge(b.status)}</td>
                  <td>
                    <span className="badge badge-neutral">{b.project_status.replace('_', ' ')}</span>
                  </td>
                  <td>{new Date(b.created_at).toLocaleDateString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
