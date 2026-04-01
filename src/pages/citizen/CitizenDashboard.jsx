import { Routes, Route } from 'react-router-dom';
import Layout from '../../components/Layout';
import CitizenOverview from './CitizenOverview';
import PragatiChat from '../../components/PragatiChat';
import SubmitComplaint from './SubmitComplaint';
import MyComplaints from './MyComplaints';
import ActiveProjects from './ActiveProjects';
import SubmitFeedback from './SubmitFeedback';

export default function CitizenDashboard() {
  const links = [
    { label: 'Overview', path: '/citizen', exact: true, icon: '📊' },
    { label: 'Pragati AI', path: '/citizen/chat', icon: '🤖' },
    { label: 'Submit Complaint', path: '/citizen/complain', icon: '📝' },
    { label: 'My Complaints', path: '/citizen/complaints', icon: '📋' },
    { label: 'City Projects', path: '/citizen/projects', icon: '🏗️' },
    { label: 'Project Feedback', path: '/citizen/feedback', icon: '⭐' }
  ];

  return (
    <Layout links={links}>
      <Routes>
        <Route path="/" element={<CitizenOverview />} />
        <Route path="/chat" element={<PragatiChat />} />
        <Route path="/complain" element={<SubmitComplaint />} />
        <Route path="/complaints" element={<MyComplaints />} />
        <Route path="/projects" element={<ActiveProjects />} />
        <Route path="/feedback" element={<SubmitFeedback />} />
      </Routes>
    </Layout>
  );
}
