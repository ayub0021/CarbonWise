import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import {
  Leaf,
  LayoutDashboard,
  Calculator,
  CheckSquare,
  Lightbulb,
  Users,
  Trophy,
  Target,
  BarChart3,
  User,
  Gift,
  LogOut,
  Menu,
  X,
  Zap
} from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

const navItems = [
  { path: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/app/calculator', label: 'Calculator', icon: Calculator },
  { path: '/app/habits', label: 'Habits', icon: CheckSquare },
  { path: '/app/insights', label: 'AI Insights', icon: Lightbulb },
  { path: '/app/twin', label: 'Carbon Twin', icon: Zap },
  { path: '/app/battle', label: 'Carbon Battle', icon: Users },
  { path: '/app/challenges', label: 'Challenges', icon: Target },
  { path: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/app/wrapped', label: 'Wrapped', icon: Gift },
  { path: '/app/profile', label: 'Profile', icon: User },
];

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const { profile, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #0a0a0a 0%, #022c22 50%, #0a0a0a 100%)' }}>
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: sidebarOpen ? 0 : '-100%' }}
        className="fixed inset-y-0 left-0 z-50 w-72 glass border-r border-white/10 lg:translate-x-0 lg:static lg:w-64"
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-white/10">
            <Link to="/" className="flex items-center gap-3">
              <motion.div
                whileHover={{ rotate: 360, scale: 1.1 }}
                transition={{ duration: 0.5 }}
                className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center shadow-glow"
              >
                <Leaf className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <h1 className="font-display font-bold text-xl gradient-text">CarbonWise</h1>
                <p className="text-xs text-gray-500">Small actions. Big impact.</p>
              </div>
            </Link>
          </div>

          {/* User Stats Mini */}
          {profile && (
            <div className="p-4 mx-4 mt-4 glass-card">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                  <span className="text-white font-semibold">
                    {profile.full_name?.charAt(0) || 'U'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{profile.full_name || 'User'}</p>
                  <div className="flex items-center gap-2">
                    <Trophy className="w-3 h-3 text-emerald-400" />
                    <span className="text-xs text-emerald-400 font-medium">{profile.green_points} pts</span>
                    {profile.current_streak > 0 && (
                      <>
                        <span className="text-gray-600">•</span>
                        <span className="text-xs text-orange-400">{profile.current_streak} day streak</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-hide">
            <div className="space-y-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = item.icon;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`nav-link ${isActive ? 'active' : ''}`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="ml-auto w-2 h-2 rounded-full bg-emerald-500"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Sign Out */}
          <div className="p-4 border-t border-white/10">
            <button
              onClick={signOut}
              className="w-full nav-link text-red-400 hover:text-red-300 hover:bg-red-500/10"
            >
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Mobile Toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 glass-button rounded-xl"
      >
        {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-4 lg:p-8 pt-16 lg:pt-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
