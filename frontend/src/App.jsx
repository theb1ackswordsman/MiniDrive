import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth, AuthProvider } from './hooks/useAuth';
import { ThemeProvider, useTheme } from './hooks/useTheme';

// Layout
import Navbar from './components/Navbar';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import SharePage from './pages/SharePage';

function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh] bg-dark-900">
        <div className="w-12 h-12 border-4 border-gray-100 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

import Sidebar from './components/Sidebar';
import BackgroundEffect from './components/BackgroundEffect';

function AppContent() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isPublicRoute = ['/', '/login', '/signup'].includes(location.pathname) || location.pathname.startsWith('/share/');
  
  // Public routes are ALWAYS dark themed for that "premium" feel
  // Logged in dashboard respects the user's theme choice
  const displayTheme = isPublicRoute ? 'dark' : theme;

  return (
    <div className={`min-h-screen flex flex-col ${!isPublicRoute ? 'pt-16' : ''} ${displayTheme === 'dark' ? 'bg-[#060010] text-white' : 'bg-white text-gray-900'} relative transition-colors duration-300`}>
      <BackgroundEffect forceTheme={isPublicRoute ? 'dark' : null} />
      {!isPublicRoute && <Navbar />}
      <div className="flex flex-1 overflow-hidden">
        {user && !isAdminRoute && !isPublicRoute && <Sidebar onUploadClick={() => window.dispatchEvent(new CustomEvent('open-upload'))} />}
        
        <main className={`flex-1 transition-all duration-300 ${user && !isAdminRoute && !isPublicRoute ? 'ml-64' : ''}`}>
          <div className={`${isPublicRoute ? 'h-full w-full' : 'h-full w-full max-w-[1600px] mx-auto px-6 py-6'}`}>
            <Routes>
              {/* ... routes remain same ... */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard category="all" /></ProtectedRoute>} />
              <Route path="/starred" element={<ProtectedRoute><Dashboard category="starred" /></ProtectedRoute>} />
              <Route path="/trash" element={<ProtectedRoute><Dashboard category="trash" /></ProtectedRoute>} />
              <Route path="/recent" element={<ProtectedRoute><Dashboard category="recent" /></ProtectedRoute>} />
              <Route path="/shared" element={<ProtectedRoute><Dashboard category="shared" /></ProtectedRoute>} />
              
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
              
              <Route path="/share/:fileId" element={<SharePage />} />
              
              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
