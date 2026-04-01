import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function ManageBids() {
  const { API_URL } = useAuth();
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProjectId) fetchBids(selectedProjectId);
    else setBids([]);
  }, [selectedProjectId]);

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/projects`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setProjects(data.filter(p => p.status === 'BIDDING'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBids = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/bids/projects/${id}/bids`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBids(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const currentProject = projects.find(p => p.id === parseInt(selectedProjectId));

  const handleApprove = async (bidId, contractorName, amount) => {
    if (!window.confirm(`Are you sure you want to award the contract to ${contractorName} for ₹${(amount/100000).toFixed(2)} L? This action cannot be undone.`)) return;

    setApproving(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/bids/${bidId}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error(await res.text());
      alert('Contract awarded successfully! The project has been moved to IN PROGRESS.');
      setSelectedProjectId('');
      fetchProjects();
    } catch (err) { alert(err.message); }
    setApproving(false);
  };

  if (loading) return <div>Loading active tenders...</div>;

  return (
    <div>
      <h2 className="page-title">⚖️ Open Tender Evaluation</h2>
      
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Select Project for Review</h3>
        <select 
          value={selectedProjectId} 
          onChange={(e) => setSelectedProjectId(e.target.value)}
          style={{ WebkitAppearance: 'none' }}
        >
          <option value="">-- Choose an open project --</option>
          {projects.map(p => (
            <option key={p.id} value={p.id}>{p.title} (Closing: {new Date(p.bid_deadline).toLocaleDateString()})</option>
          ))}
        </select>
        
        {currentProject && (
          <div style={{ marginTop: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: 'var(--radius-md)' }}>
            <strong>Govt Estimated Budget:</strong> ₹{(currentProject.budget / 100000).toFixed(2)} L
          </div>
        )}
      </div>

      {selectedProjectId && (
        <div className="card">
          <h3 className="card-header">Submitted Sealed Bids ({bids.length})</h3>
          
          {bids.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No bids received yet for this project.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Contractor Profile</th>
                  <th>Bid Amount</th>
                  <th>Variance vs Budget</th>
                  <th>Tech Notes</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bids.map(b => {
                  const estBudget = currentProject.budget;
                  const diffPct = ((b.amount - estBudget) / estBudget) * 100;
                  const isOver = diffPct > 0;

                  return (
                    <tr key={b.id}>
                      <td>
                        <strong style={{ display: 'block' }}>{b.contractor_name}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{b.contractor_specialization}</span>
                      </td>
                      <td style={{ fontWeight: 700, fontSize: '1.25rem' }}>₹{(b.amount / 100000).toFixed(2)} L</td>
                      <td style={{ color: isOver ? 'var(--danger-color)' : 'var(--success-color)', fontWeight: 600 }}>
                        {isOver ? '+' : ''}{diffPct.toFixed(1)}% {isOver ? '(OVER)' : '(SAVE)'}
                      </td>
                      <td>
                        <div style={{ maxHeight: '80px', overflowY: 'auto', fontSize: '0.875rem' }}>
                          {b.notes || <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>No notes provided</span>}
                        </div>
                      </td>
                      <td>
                        <button 
                          className="btn-primary" 
                          style={{ background: 'var(--success-color)', width: 'auto' }}
                          onClick={() => handleApprove(b.id, b.contractor_name, b.amount)}
                          disabled={approving}
                        >
                          Award Contract
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
