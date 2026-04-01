import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function ManageProjects() {
  const { API_URL } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [runningAI, setRunningAI] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/projects`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setProjects(data.filter(p => p.status !== 'BIDDING'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const triggerAIAudit = async (projectId) => {
    setRunningAI(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/ai/verify/${projectId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      alert(`AI Audit Complete!\nDiscrepancy: ${data.discrepancyPct}%\nStatus: ${data.status}`);
      navigate('/government/ai');
    } catch (err) {
      alert(err.message);
    }
    setRunningAI(false);
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'IN_PROGRESS': return <span className="badge badge-info">In Progress</span>;
      case 'COMPLETED': return <span className="badge badge-success">Completed</span>;
      case 'ASSIGNED': return <span className="badge badge-warning">Assigned</span>;
      default: return <span className="badge badge-neutral">{status}</span>;
    }
  };

  if (loading) return <div>Loading active infrastructure projects...</div>;

  return (
    <div>
      <h2 className="page-title">🏗️ Infrastructure Tracking</h2>

      {projects.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)' }}>No active projects. Head to tender initiation to create one.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Project Name</th>
              <th>City</th>
              <th>Status</th>
              <th>Contractor Attached</th>
              <th>Budget Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {projects.map(p => (
              <tr key={p.id}>
                <td style={{ fontWeight: 500 }}>{p.title}</td>
                <td>{p.city_name}</td>
                <td>{getStatusBadge(p.status)}</td>
                <td>{p.contractor_name || 'None'}</td>
                <td>₹{(p.budget/10000000).toFixed(2)} Cr</td>
                <td>
                  <button 
                    className="btn-outline" 
                    onClick={() => triggerAIAudit(p.id)}
                    disabled={runningAI}
                    title="Compare claimed costs vs AI civil engineering calculations"
                  >
                    🤖 Run AI Audit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
