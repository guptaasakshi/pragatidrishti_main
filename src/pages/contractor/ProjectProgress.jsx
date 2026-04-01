import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function ProjectProgress() {
  const { user, API_URL } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);

  // Forms
  const [progressForm, setProgressForm] = useState({ percentage: '', description: '', photoUrl: '', bimData: '' });
  const [materialForm, setMaterialForm] = useState({ item: '', quantity: '', unit: 'kg', unitPrice: '', dimensions: '' });

  useEffect(() => {
    fetchMyProjects();
  }, []);

  const fetchMyProjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/projects`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      const mine = data.filter(p => p.assigned_contractor_id === user.id && ['ASSIGNED', 'IN_PROGRESS'].includes(p.status));
      setProjects(mine);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const submitProgress = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/progress/${selectedProject.id}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          percentage: parseInt(progressForm.percentage),
          description: progressForm.description,
          photo_url: progressForm.photoUrl,
          bim_data: progressForm.bimData
        })
      });
      if (!res.ok) throw new Error(await res.text());
      alert('Progress update submitted successfully!');
      setProgressForm({ percentage: '', description: '', photoUrl: '', bimData: '' });
      setSelectedProject(null);
      fetchMyProjects();
    } catch (err) { alert(err.message); }
  };

  const submitMaterial = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/progress/${selectedProject.id}/materials`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          item: materialForm.item.toLowerCase(),
          quantity: parseFloat(materialForm.quantity),
          unit: materialForm.unit,
          unit_price: parseFloat(materialForm.unitPrice),
          dimensions: materialForm.dimensions
        })
      });
      if (!res.ok) throw new Error(await res.text());
      alert('Material use logged successfully for Pragati AI Audit.');
      setMaterialForm({ item: '', quantity: '', unit: 'kg', unitPrice: '', dimensions: '' });
    } catch (err) { alert(err.message); }
  };

  if (loading) return <div>Loading your assigned projects...</div>;

  return (
    <div>
      <h2 className="page-title">🏗️ My Active Projects</h2>
      
      {!selectedProject ? (
        <>
          {projects.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>You don't have any active projects currently.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
              {projects.map(p => (
                <div key={p.id} className="card">
                  <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>{p.title}</h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Status</span>
                    <span className="badge badge-info">{p.status}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Approved Budget</span>
                    <span style={{ fontWeight: 600 }}>₹{(p.budget / 100000).toFixed(2)} L</span>
                  </div>
                  <button onClick={() => setSelectedProject(p)} className="btn-primary">
                    Manage Project Updates
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div>
          <button onClick={() => setSelectedProject(null)} className="btn-outline" style={{ marginBottom: '1.5rem' }}>
            &larr; Back to My Projects
          </button>
          
          <div className="card" style={{ background: '#f8fafc', borderColor: '#e2e8f0', marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>{selectedProject.title}</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Upload structural tracking details and log materials for AI verification.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Structural Upload Form */}
            <div className="card">
              <h3 className="card-header" style={{ marginBottom: '1.5rem' }}>Update Progress / Upload BIM</h3>
              <form onSubmit={submitProgress}>
                <div className="form-group">
                  <label>Completion Percentage (%)</label>
                  <input type="number" min="1" max="100" required value={progressForm.percentage} onChange={e => setProgressForm({...progressForm, percentage: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Structural Image/Photo URL</label>
                  <input type="url" placeholder="https://..." value={progressForm.photoUrl} onChange={e => setProgressForm({...progressForm, photoUrl: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>BIM / Floorplan Details Links</label>
                  <input type="text" placeholder="Link to AutoCAD dwg or BIM server..." value={progressForm.bimData} onChange={e => setProgressForm({...progressForm, bimData: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Update Notes</label>
                  <textarea rows="3" required value={progressForm.description} onChange={e => setProgressForm({...progressForm, description: e.target.value})}></textarea>
                </div>
                <button type="submit" className="btn-primary" style={{ background: 'var(--success-color)' }}>Submit Progress & Auto-Notify Govt</button>
              </form>
            </div>

            {/* Material Logging */}
            <div className="card">
              <h3 className="card-header" style={{ marginBottom: '1.5rem' }}>Log Material Expenses</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--danger-color)', marginBottom: '1rem', fontStyle: 'italic' }}>
                Note: All material logs are automatically audited by Pragati AI to prevent over-billing.
              </p>
              <form onSubmit={submitMaterial}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Material/Item</label>
                    <select required value={materialForm.item} onChange={e => setMaterialForm({...materialForm, item: e.target.value})} style={{ WebkitAppearance: 'none' }}>
                      <option value="">Select Item...</option>
                      <option value="cement">Cement</option>
                      <option value="steel">Steel Rebar</option>
                      <option value="sand">Sand</option>
                      <option value="aggregate">Aggregate (Gravel)</option>
                      <option value="labor">Daily Labor</option>
                      <option value="equipment">Heavy Equipment Rental</option>
                      <option value="other">Other / General</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Quantity Used</label>
                    <input type="number" step="0.01" required value={materialForm.quantity} onChange={e => setMaterialForm({...materialForm, quantity: e.target.value})} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Unit of Measure</label>
                    <select required value={materialForm.unit} onChange={e => setMaterialForm({...materialForm, unit: e.target.value})} style={{ WebkitAppearance: 'none' }}>
                      <option value="bags">Bags (50kg)</option>
                      <option value="kg">Kilograms (kg)</option>
                      <option value="ton">Tons</option>
                      <option value="cft">Cubic Feet (cft)</option>
                      <option value="days">Man-Days</option>
                      <option value="hours">Hours</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Unit Price (₹)</label>
                    <input type="number" step="0.1" required value={materialForm.unitPrice} onChange={e => setMaterialForm({...materialForm, unitPrice: e.target.value})} />
                  </div>
                </div>

                <div className="form-group">
                  <label>Physical Dimensions (Volumetric context for AI)</label>
                  <input type="text" placeholder="e.g. 10m x 2m x 0.5m excavation" value={materialForm.dimensions} onChange={e => setMaterialForm({...materialForm, dimensions: e.target.value})} />
                </div>

                <div style={{ borderTop: '1px solid var(--border-color)', margin: '1rem 0', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Total Billed Cost</span>
                  <span style={{ fontWeight: 600, fontSize: '1.25rem' }}>
                    ₹{((parseFloat(materialForm.quantity) || 0) * (parseFloat(materialForm.unitPrice) || 0)).toLocaleString()}
                  </span>
                </div>

                <button type="submit" className="btn-primary">Submit Material Log</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
