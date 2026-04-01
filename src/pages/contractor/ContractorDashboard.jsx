import { Routes, Route } from 'react-router-dom';
import Layout from '../../components/Layout';
import ContractorOverview from './ContractorOverview';
import AvailableProjects from './AvailableProjects';
import MyBids from './MyBids';
import ProjectProgress from './ProjectProgress';
import Leaderboard from './Leaderboard';
import PragatiChat from '../../components/PragatiChat';

export default function ContractorDashboard() {
  const links = [
    { label: 'Overview', path: '/contractor', exact: true, icon: '📊' },
    { label: 'Find Projects', path: '/contractor/projects', icon: '🔍' },
    { label: 'My Bids', path: '/contractor/bids', icon: '📋' },
    { label: 'My Projects', path: '/contractor/progress', icon: '🏗️' },
    { label: 'Leaderboard', path: '/contractor/leaderboard', icon: '🏆' },
    { label: 'Pragati AI', path: '/contractor/chat', icon: '🤖' }
  ];

  return (
    <Layout links={links}>
      <Routes>
        <Route path="/" element={<ContractorOverview />} />
        <Route path="/projects" element={<AvailableProjects />} />
        <Route path="/bids" element={<MyBids />} />
        <Route path="/progress" element={<ProjectProgress />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/chat" element={<PragatiChat />} />
      </Routes>
    </Layout>
  );
}
