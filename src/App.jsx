import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SeekerDashboard from './pages/SeekerDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import ServiceRequests from './pages/ServiceRequests';
import Projects from './pages/Projects';
import Onboarding from './pages/Onboarding';
import './App.css';

const ProtectedRoute = ({ children, requireComplete = true, requireIncomplete = false }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  if (!user) return <Navigate to="/login" />;

  if (requireComplete && user.role === 'incomplete') {
    return <Navigate to="/onboarding" />;
  }

  if (requireIncomplete && user.role !== 'incomplete') {
    return <Navigate to="/dashboard" />;
  }

  return children;
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute requireComplete={false} requireIncomplete={true}>
                <Onboarding />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                {/* Dynamically load the correct dashboard based on role */}
                <RoleDashboardSelector />
              </ProtectedRoute>
            }
          />
          <Route
            path="/service-requests"
            element={
              <ProtectedRoute>
                <ServiceRequests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects"
            element={
              <ProtectedRoute>
                <Projects />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

const RoleDashboardSelector = () => {
  const { user } = useAuth();
  if (user?.role === 'skill_seeker') return <SeekerDashboard />;
  if (user?.role === 'skill_provider') return <ProviderDashboard />;
  // Fallback to the original Citizen/Volunteer generic Dashboard
  return <Dashboard />;
};

export default App;
