import { Routes, Route } from 'react-router-dom';
// import Layout from '../../components/Layout';
import AdminOverview from './AdminOverview';
import UserApprovals from './UserApprovals';
import PragatiChat from '../../components/PragatiChat';

export default function AdminDashboard() {
  const links = [
    { label: 'Platform Stats', path: '/admin', exact: true, icon: '📈' },
    { label: 'Pending Approvals', path: '/admin/approvals', icon: '✅' },
    { label: 'Pragati AI', path: '/admin/chat', icon: '🤖' }
  ];

  return (
    <Layout links={links}>
      <Routes>
        <Route path="/" element={<AdminOverview />} />
        <Route path="/approvals" element={<UserApprovals />} />
        <Route path="/chat" element={<PragatiChat />} />
      </Routes>
    </Layout>
  );
}
