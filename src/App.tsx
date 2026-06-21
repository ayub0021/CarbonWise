import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { Dashboard } from './pages/Dashboard';
import { CarbonCalculator } from './pages/CarbonCalculator';
import { HabitTracker } from './pages/HabitTracker';
import { AIInsights } from './pages/AIInsights';
import { CarbonTwin } from './pages/CarbonTwin';
import { CarbonBattle } from './pages/CarbonBattle';
import { Challenges } from './pages/Challenges';
import { Analytics } from './pages/Analytics';
import { Profile } from './pages/Profile';
import { SustainabilityWrapped } from './pages/SustainabilityWrapped';
import { motion, AnimatePresence } from 'framer-motion';
import './index.css';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0a0a0a 0%, #022c22 50%, #0a0a0a 100%)' }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route
        path="/app/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="calculator" element={<CarbonCalculator />} />
                <Route path="habits" element={<HabitTracker />} />
                <Route path="insights" element={<AIInsights />} />
                <Route path="twin" element={<CarbonTwin />} />
                <Route path="battle" element={<CarbonBattle />} />
                <Route path="challenges" element={<Challenges />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="profile" element={<Profile />} />
                <Route path="wrapped" element={<SustainabilityWrapped />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AnimatePresence mode="wait">
          <AppRoutes />
        </AnimatePresence>
      </Router>
    </AuthProvider>
  );
}

export default App;
