import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';

// Public pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';
import UnauthorizedPage from './pages/UnauthorizedPage';

// Shared protected pages
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import SettingsPage from './pages/SettingsPage';

// Client pages
import ClientDashboard from './pages/client/ClientDashboard';
import MyProjects from './pages/client/MyProjects';
import PostProject from './pages/client/PostProject';
import ViewBids from './pages/client/ViewBids';
import ManageTasks from './pages/client/ManageTasks';
import BrowseFreelancers from './pages/client/BrowseFreelancers';

// Freelancer pages
import FreelancerDashboard from './pages/freelancer/FreelancerDashboard';
import BrowseProjects from './pages/freelancer/BrowseProjects';
import ProjectDetail from './pages/freelancer/ProjectDetail';
import MyBids from './pages/freelancer/MyBids';
import ActiveWork from './pages/freelancer/ActiveWork';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminProjects from './pages/admin/AdminProjects';

// Layout components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

function PublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function DashboardRouter() {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === 'admin') return <AdminDashboard />;
  if (user.role === 'client') return <ClientDashboard />;
  return <FreelancerDashboard />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b', color: '#f1f5f9', borderRadius: '12px',
              fontSize: '14px', fontWeight: '500', padding: '12px 16px',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#f1f5f9' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#f1f5f9' } },
          }}
        />
        <ErrorBoundary>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<PublicLayout><LandingPage /></PublicLayout>} />
            <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />
            <Route path="/register" element={<PublicLayout><RegisterPage /></PublicLayout>} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* Protected: Dashboard (role-based) */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardRouter /></ProtectedRoute>} />

            {/* Protected: Shared */}
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/profile/:id" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

            {/* Client routes */}
            <Route path="/projects" element={<ProtectedRoute roles={['client']}><MyProjects /></ProtectedRoute>} />
            <Route path="/projects/new" element={<ProtectedRoute roles={['client']}><PostProject /></ProtectedRoute>} />
            <Route path="/projects/:id/bids" element={<ProtectedRoute roles={['client']}><ViewBids /></ProtectedRoute>} />
            <Route path="/projects/:id/tasks" element={<ProtectedRoute roles={['client', 'freelancer']}><ManageTasks /></ProtectedRoute>} />
            <Route path="/freelancers" element={<ProtectedRoute roles={['client']}><BrowseFreelancers /></ProtectedRoute>} />

            {/* Freelancer routes */}
            <Route path="/browse" element={<ProtectedRoute roles={['freelancer']}><BrowseProjects /></ProtectedRoute>} />
            <Route path="/projects/:id" element={<ProtectedRoute roles={['freelancer', 'client']}><ProjectDetail /></ProtectedRoute>} />
            <Route path="/my-bids" element={<ProtectedRoute roles={['freelancer']}><MyBids /></ProtectedRoute>} />
            <Route path="/my-work" element={<ProtectedRoute roles={['freelancer']}><ActiveWork /></ProtectedRoute>} />
            <Route path="/my-work/:projectId/tasks" element={<ProtectedRoute roles={['freelancer']}><ManageTasks /></ProtectedRoute>} />

            {/* Admin routes */}
            <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
            <Route path="/admin/projects" element={<ProtectedRoute roles={['admin']}><AdminProjects /></ProtectedRoute>} />

            {/* 404 */}
            <Route path="/not-found" element={<NotFoundPage />} />
            <Route path="*" element={<Navigate to="/not-found" replace />} />
          </Routes>
        </ErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  );
}
