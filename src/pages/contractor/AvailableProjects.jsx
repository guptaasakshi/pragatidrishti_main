import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AvailableProjects() {
  const { user, API_URL } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [myBids, setMyBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidForm, setBidForm] = useState({ show: false, project: null, amount: '', notes: '' });
  const [submittingBid, setSubmittingBid] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [projRes, bidsRes] = await Promise.all([
        fetch(`${API_URL}/projects?status=BIDDING`, { headers }),
        fetch(`${API_URL}/bids/my`, { headers })
      ]);

      const projs = await projRes.json();
      const bids = await bidsRes.json();
      
      setProjects(projs);
      setMyBids(bids);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const hasAlreadyBid = (projectId) => {
    return myBids.some(b => b.project_id === projectId);
  };

  const submitBid = async (e) => {
    e.preventDefault();
    setSubmittingBid(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/bids/projects/${bidForm.project.id}/bids`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ 
          amount: parseFloat(bidForm.amount), 
          notes: bidForm.notes,
          breakdown: { label: 'Automated 1-time blind bid submitted' }
        })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      alert('Blind bid submitted successfully! The government review board will evaluate and select a winner shortly.');
      setBidForm({ show: false, project: null, amount: '', notes: '' });
      fetchData(); // refresh list
    } catch (err) {
      alert(err.message);
    }
    setSubmittingBid(false);
  };

  if (loading) return <div>Loading available projects...</div>;

  return (
    <div>
      <h2 className="page-title">🔍 Open Projects for Bidding</h2>
      
      <div className="card" style={{ background: '#eff6ff', borderColor: '#bfdbfe', marginBottom: '2rem' }}>
        <strong>Important Rule:</strong> The Pragati portal uses a <strong>one-time blind bidding system</strong> to eliminate corruption and cartels. You cannot see what other contractors are bidding, and you only get one chance to submit your most competitive price.
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {projects.map(p => {
          const bidDeadline = new Date(p.bid_deadline);
          const isExpired = bidDeadline < new Date();
          const alreadyBid = hasAlreadyBid(p.id);

          return (
            <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.25rem' }}>{p.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem', flex: 1 }}>{p.description}</p>
              
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Estimated Budget</span>
                  <span style={{ fontWeight: 600 }}>₹{(p.budget / 100000).toFixed(2)} Lakhs</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Deadline</span>
                  <span style={{ color: isExpired ? 'var(--danger-color)' : 'inherit', fontWeight: isExpired ? 600 : 'normal' }}>
                    {bidDeadline.toLocaleDateString()}
                  </span>
                </div>

                {alreadyBid ? (
                  <button className="btn-primary" style={{ background: 'var(--success-color)' }} disabled>
                    ✅ Bid Already Submitted
                  </button>
                ) : isExpired ? (
                  <button className="btn-primary" style={{ background: 'var(--text-secondary)' }} disabled>
                    Deadline Passed
                  </button>
                ) : (
                  <button 
                    onClick={() => setBidForm({ show: true, project: p, amount: '', notes: '' })} 
                    className="btn-primary"
                  >
                    Submit Blind Bid
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {projects.length === 0 && (
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '3rem' }}>
          No open projects available for bidding at the moment.
        </p>
      )}

      {/* Bid Form Modal */}
      {bidForm.show && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px' }}>
            <h3 style={{ marginBottom: '1rem' }}>Submit Confidential Bid</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
              Project: <strong>{bidForm.project.title}</strong><br/>
              Est. Budget: ₹{(bidForm.project.budget / 100000).toFixed(2)} Lakhs
            </p>
            
            <form onSubmit={submitBid}>
              <div className="form-group">
                <label>Your Total Bid Amount (₹)</label>
                <input 
                  type="number" 
                  min="10000"
                  step="1000"
                  required 
                  value={bidForm.amount}
                  onChange={e => setBidForm({...bidForm, amount: e.target.value})}
                  placeholder="e.g. 4800000"
                />
              </div>
              
              <div className="form-group">
                <label>Technical Notes & Timeline Commitment</label>
                <textarea 
                  rows="4" 
                  required
                  value={bidForm.notes}
                  onChange={e => setBidForm({...bidForm, notes: e.target.value})}
                  placeholder="Describe your timeline, resources to be deployed, and any technical guarantees..."
                ></textarea>
              </div>

              <div className="card" style={{ background: '#fef2f2', borderColor: '#fecaca', padding: '1rem', marginBottom: '1.5rem' }}>
                <small style={{ color: 'var(--danger-color)' }}>
                  <strong>WARNING:</strong> This is a one-time blind bid. Once submitted, you cannot change your price or see competitors' prices.
                </small>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="button" onClick={() => setBidForm({ show: false, project: null, amount: '', notes: '' })} className="btn-outline" style={{ flex: 1, color: 'var(--text-main)', borderColor: 'var(--border-color)' }}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={submittingBid}>
                  {submittingBid ? 'Encrypting & Submitting...' : 'Submit Blind Bid'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
