import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function UserApprovals() {
  const { API_URL } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/pending-users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    setActionId(id);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/${action}/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Action failed');
      fetchPending();
    } catch (err) {
      alert(err.message);
    }
    setActionId(null);
  };

  if (loading) return <div>Loading pending verifications...</div>;

  return (
    <div className="card">
      <h2 className="card-header">✅ Pending Identity Verifications</h2>
      
      {users.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)' }}>No pending approvals. All queues clear!</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Applicant Name</th>
              <th>Email Address</th>
              <th>Requested Role</th>
              <th>City</th>
              <th>Date Appied</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td style={{ fontWeight: 500 }}>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <span className={`badge ${u.role === 'CONTRACTOR' ? 'badge-warning' : 'badge-info'}`}>
                    {u.role}
                  </span>
                </td>
                <td>{u.city_name || '-'}</td>
                <td>{new Date(u.created_at).toLocaleDateString()}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      className="btn-primary" 
                      style={{ padding: '0.25rem 0.5rem', background: 'var(--success-color)' }}
                      onClick={() => handleAction(u.id, 'approve')}
                      disabled={actionId === u.id}
                    >
                      Approve
                    </button>
                    <button 
                      className="btn-primary" 
                      style={{ padding: '0.25rem 0.5rem', background: 'var(--danger-color)' }}
                      onClick={() => handleAction(u.id, 'reject')}
                      disabled={actionId === u.id}
                    >
                      Reject
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
