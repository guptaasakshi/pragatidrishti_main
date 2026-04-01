import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Unauthorized from './pages/Unauthorized';

import AdminDashboard from './pages/admin/AdminDashboard';
import MainGovtDashboard from './pages/government/GovtDashboard';
import GovtEmployeeDashboard from './pages/employee/EmployeeDashboard';
import ContractorDashboard from './pages/contractor/ContractorDashboard';
import CitizenDashboard from './pages/citizen/CitizenDashboard';

const App = () => {
  const { user } = useAuth();

  const getDashboardRoute = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'ADMIN': return '/admin';
      case 'MAIN_GOVT': return '/government';
      case 'GOVT_EMPLOYEE': return '/employee';
      case 'CONTRACTOR': return '/contractor';
      case 'CITIZEN': return '/citizen';
      default: return '/login';
    }
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={!user ? <Login /> : <Navigate to={getDashboardRoute()} replace />} />
        <Route path="/signup" element={!user ? <Signup /> : <Navigate to={getDashboardRoute()} replace />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Protected Routes by Role */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin/*" element={<AdminDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['MAIN_GOVT', 'ADMIN']} />}>
          <Route path="/government/*" element={<MainGovtDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['GOVT_EMPLOYEE', 'ADMIN']} />}>
          <Route path="/employee/*" element={<GovtEmployeeDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['CONTRACTOR']} />}>
          <Route path="/contractor/*" element={<ContractorDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['CITIZEN']} />}>
          <Route path="/citizen/*" element={<CitizenDashboard />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
