import { Routes, Route } from 'react-router-dom';
import Layout from '../../components/Layout';
import GovtOverview from './GovtOverview';
import ProjectUpload from './ProjectUpload';
import ManageBids from './ManageBids';
import ManageProjects from './ManageProjects';
import AiVerifications from './AiVerifications';
import ContractorRankings from './ContractorRankings';
import CitizenHeroes from './CitizenHeroes';
import PragatiChat from '../../components/PragatiChat';

export default function GovtDashboard() {
  const links = [
    { label: 'Platform Status', path: '/government', exact: true, icon: '🏛️' },
    { label: 'Create Project', path: '/government/upload', icon: '📝' },
    { label: 'Review Bids', path: '/government/bids', icon: '⚖️' },
    { label: 'Track Projects', path: '/government/projects', icon: '🏗️' },
    { label: 'AI Cost Audit Data', path: '/government/ai', icon: '🤖' },
    { label: 'Contractor Rankings', path: '/government/rankings', icon: '🏆' },
    { label: 'Citizen Heroes', path: '/government/heroes', icon: '🦸' },
    { label: 'Pragati AI', path: '/government/chat', icon: '💬' }
  ];

  return (
    <Layout links={links}>
      <Routes>
        <Route path="/" element={<GovtOverview />} />
        <Route path="/upload" element={<ProjectUpload />} />
        <Route path="/bids" element={<ManageBids />} />
        <Route path="/projects" element={<ManageProjects />} />
        <Route path="/ai" element={<AiVerifications />} />
        <Route path="/rankings" element={<ContractorRankings />} />
        <Route path="/heroes" element={<CitizenHeroes />} />
        <Route path="/chat" element={<PragatiChat />} />
      </Routes>
    </Layout>
  );
}

