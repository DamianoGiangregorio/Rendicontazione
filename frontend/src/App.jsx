// frontend/src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import CorsiPage from './pages/CorsiPage';
import FatturePage from './pages/FatturePage';
import CalendarioPage from './pages/CalendarioPage';

function PrivateRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return (
    <div className="flex h-screen items-center justify-center text-gray-400 text-sm">
      Caricamento...
    </div>
  );
  return isAuthenticated ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/*" element={
        <PrivateRoute>
          <Layout>
            <Routes>
              <Route path="/dashboard"  element={<Dashboard />} />
              <Route path="/corsi"      element={<CorsiPage />} />
              <Route path="/fatture"    element={<FatturePage />} />
              <Route path="/calendario" element={<CalendarioPage />} />
              <Route path="*"           element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Layout>
        </PrivateRoute>
      } />
    </Routes>
  );
}
