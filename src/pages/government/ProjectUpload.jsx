import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function ProjectUpload() {
  const { API_URL } = useAuth();
  const navigate = useNavigate();
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', city_id: '', budget: '', category: 'Road', bid_deadline: '', start_date: '', end_date: ''
  });

  useEffect(() => {
    fetchCities();
  }, []);

  const fetchCities = async () => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/admin/cities`, { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setCities(await res.json());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...formData,
          budget: parseFloat(formData.budget),
          city_id: parseInt(formData.city_id)
        })
      });
      if (!res.ok) throw new Error(await res.text());
      alert('Project successfully created. Notifications dispatched to all approved contractors for blind bidding.');
      navigate('/government/projects');
    } catch (err) { alert(err.message); }
    setLoading(false);
  };

  return (
    <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 className="card-header">📝 Public Infrastructure Upload & Tender Initiation</h2>
      
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div className="form-group">
            <label>Project Title (Public Facing)</label>
            <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Smart City LED Phase 2" />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} style={{ WebkitAppearance: 'none' }}>
              <option value="Road">Roadways & Highways</option>
              <option value="Water">Water Supply</option>
              <option value="Electrical">Electrical Grid</option>
              <option value="Building">Public Building / Hospital</option>
              <option value="Bridge">Bridge / Flyover</option>
              <option value="Drainage">Sewer / Drainage</option>
              <option value="Parks">Public Parks</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Scope of Work / Description</label>
          <textarea rows="4" required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Provide detailed blueprint context..."></textarea>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div className="form-group">
            <label>City Jurisdiction</label>
            <select required value={formData.city_id} onChange={e => setFormData({...formData, city_id: e.target.value})} style={{ WebkitAppearance: 'none' }}>
              <option value="">-- Select Target City --</option>
              {cities.map(c => <option key={c.id} value={c.id}>{c.name}, {c.state}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Estimated Govt Budget (₹)</label>
            <input type="number" min="100000" step="100000" required value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})} placeholder="e.g. 50000000" />
            {formData.budget && <small className="hint-text">₹{(formData.budget/10000000).toFixed(2)} Crores</small>}
          </div>
        </div>

        <div className="card" style={{ background: '#f8fafc', padding: '1.5rem', marginTop: '1rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Timeline Directives</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Bid Closing Deadline</label>
              <input type="date" required value={formData.bid_deadline} onChange={e => setFormData({...formData, bid_deadline: e.target.value})} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Target Start Date</label>
              <input type="date" required value={formData.start_date} onChange={e => setFormData({...formData, start_date: e.target.value})} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Hard Completion Target</label>
              <input type="date" required value={formData.end_date} onChange={e => setFormData({...formData, end_date: e.target.value})} />
            </div>
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '2rem' }}>
          {loading ? 'Processing & Notifying Contractors...' : 'Authorize & Open for Bidding'}
        </button>
      </form>
    </div>
  );
}
