import { Routes, Route } from 'react-router-dom';
import Layout from '../../components/Layout';
import EmployeeOverview from './EmployeeOverview';
import ResolveComplaints from './ResolveComplaints';
import PragatiChat from '../../components/PragatiChat';

export default function EmployeeDashboard() {
  const links = [
    { label: 'Area Overview', path: '/employee', exact: true, icon: '📍' },
    { label: 'Manage Complaints', path: '/employee/complaints', icon: '📋' },
    { label: 'Pragati AI', path: '/employee/chat', icon: '🤖' }
  ];

  return (
    <Layout links={links}>
      <Routes>
        <Route path="/" element={<EmployeeOverview />} />
        <Route path="/complaints" element={<ResolveComplaints />} />
        <Route path="/chat" element={<PragatiChat />} />
      </Routes>
    </Layout>
  );
}
