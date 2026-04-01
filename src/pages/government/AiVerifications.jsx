import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function AiVerifications() {
  const { API_URL } = useAuth();
  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/ai/verifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch verifications');
      const data = await res.json();
      setVerifications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Normalize details to handle both old format {ai, contractor} and new format {ai_estimated, contractor_claimed, difference}
  const normalizeDetails = (rawDetails) => {
    try {
      const parsed = typeof rawDetails === 'string' ? JSON.parse(rawDetails) : rawDetails;
      const normalized = {};
      Object.entries(parsed).forEach(([item, data]) => {
        const aiEstimated = data.ai_estimated ?? data.ai ?? 0;
        const contractorClaimed = data.contractor_claimed ?? data.contractor ?? 0;
        const difference = data.difference ?? (contractorClaimed - aiEstimated);
        normalized[item] = {
          ai_estimated: aiEstimated,
          contractor_claimed: contractorClaimed,
          difference: difference,
          unit_price: data.unit_price ?? 0
        };
      });
      return normalized;
    } catch (e) {
      console.error('Failed to parse details:', e);
      return {};
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'CRITICAL': return <span className="badge badge-danger">High Discrepancy (Audit Alert)</span>;
      case 'FLAGGED': return <span className="badge badge-warning">Review Needed</span>;
      case 'OK': return <span className="badge badge-success">Cost Verified OK</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  if (loading) return <div>Connecting to Pragati AI Engine...</div>;
  if (error) return <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--danger-color)' }}>Error: {error}</div>;

  return (
    <div>
      <h2 className="page-title">🤖 AI Cost Discrepancy Audits</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        Automated civil engineering analysis comparing contractor-submitted material invoices against AI-estimated quantities based on project dimensions and <strong>crowdsourced local market rates</strong>.
      </p>

      {verifications.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>No AI audits run yet. Assign an audit from the track projects screen.</div>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {verifications.map(v => {
            const details = normalizeDetails(v.details);
            const isCritical = v.status === 'CRITICAL';
            const discPct = v.discrepancy_pct ?? 0;
            
            return (
              <div key={v.id} className="card" style={{ borderLeft: isCritical ? '5px solid var(--danger-color)' : v.status === 'FLAGGED' ? '5px solid var(--warning-color)' : '5px solid var(--success-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem 0' }}>{v.project_title}</h3>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      Location: <strong>{v.city_name}</strong> | Audit Date: {new Date(v.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    {getStatusBadge(v.status)}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) minmax(200px, 1fr) 200px', gap: '1rem', marginBottom: '1.5rem', background: '#f8fafc', padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>Total Contractor Bill</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>₹{((v.contractor_claimed_cost || 0)/100000).toFixed(2)} L</span>
                  </div>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>AI Re-calculated Truth <span title="Calculated using standardized ratios + crowdsourced local prices">ℹ️</span></span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>₹{((v.ai_estimated_cost || 0)/100000).toFixed(2)} L</span>
                  </div>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>Leakage Variance</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: Math.abs(discPct) > 15 ? 'var(--danger-color)' : Math.abs(discPct) > 5 ? 'var(--warning-color)' : 'var(--success-color)' }}>
                      {discPct >= 0 ? '+' : ''}{discPct.toFixed(2)}%
                    </span>
                  </div>
                </div>

                <h4 style={{ marginBottom: '1rem', fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Itemized Breakdown (Major Factors)</h4>
                <table>
                  <thead>
                    <tr>
                      <th style={{ padding: '0.5rem 1rem' }}>Material Factor</th>
                      <th style={{ padding: '0.5rem 1rem', textAlign: 'right' }}>Contractor Claim (₹)</th>
                      <th style={{ padding: '0.5rem 1rem', textAlign: 'right' }}>AI Standard (₹)</th>
                      <th style={{ padding: '0.5rem 1rem', textAlign: 'right' }}>Discrepancy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(details).sort((a,b) => (b[1].difference || 0) - (a[1].difference || 0)).map(([item, data]) => {
                      if (data.ai_estimated === 0 && data.contractor_claimed === 0) return null;
                      const aiEst = data.ai_estimated || 1;
                      const diffP = ((data.contractor_claimed - aiEst) / aiEst * 100);
                      
                      return (
                        <tr key={item} style={{ background: diffP > 15 ? '#fef2f2' : 'transparent' }}>
                          <td style={{ padding: '0.5rem 1rem', textTransform: 'capitalize', fontWeight: 500 }}>{item}</td>
                          <td style={{ padding: '0.5rem 1rem', textAlign: 'right' }}>{(data.contractor_claimed/100000).toFixed(3)} L</td>
                          <td style={{ padding: '0.5rem 1rem', textAlign: 'right', color: 'var(--primary-color)' }}>{(data.ai_estimated/100000).toFixed(3)} L</td>
                          <td style={{ padding: '0.5rem 1rem', textAlign: 'right', fontWeight: 600, color: diffP > 15 ? 'var(--danger-color)' : 'inherit' }}>
                            {data.difference > 0 ? '+' : ''}₹{(data.difference || 0).toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                
                {Math.abs(discPct) > 20 && (
                  <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                    <button className="btn-primary" style={{ background: 'var(--danger-color)', width: 'auto' }}>Halt Fund Disbursement</button>
                    <button className="btn-outline">Trigger Manual Audit</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
