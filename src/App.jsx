import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import DemoBanner from './components/DemoBanner';
import Footer from './components/Footer';
import { CitizenRoute, AdminRoute } from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ExploreIssuesPage from './pages/ExploreIssuesPage';
import TrackComplaintPage from './pages/TrackComplaintPage';
import CitizenLoginPage from './pages/CitizenLoginPage';
import CitizenRegisterPage from './pages/CitizenRegisterPage';
import CitizenDashboardPage from './pages/CitizenDashboardPage';
import ReportIssuePage from './pages/ReportIssuePage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  const Router = window.location.protocol === 'file:' ? HashRouter : BrowserRouter;

  return (
    <AuthProvider>
      <Router>
        <div className="app-shell">
          <DemoBanner />
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/explore" element={<ExploreIssuesPage />} />
              <Route path="/track" element={<TrackComplaintPage />} />

              {/* Citizen Auth & Protected Citizen Routes */}
              <Route path="/citizen/login" element={<CitizenLoginPage />} />
              <Route path="/citizen/register" element={<CitizenRegisterPage />} />
              <Route
                path="/citizen/dashboard"
                element={
                  <CitizenRoute>
                    <CitizenDashboardPage />
                  </CitizenRoute>
                }
              />
              <Route
                path="/report"
                element={
                  <CitizenRoute>
                    <ReportIssuePage />
                  </CitizenRoute>
                }
              />

              {/* Admin Auth & Protected Admin Routes */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route
                path="/admin/dashboard"
                element={
                  <AdminRoute>
                    <AdminDashboardPage />
                  </AdminRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}
