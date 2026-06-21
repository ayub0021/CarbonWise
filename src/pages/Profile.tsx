import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import type { CarbonCalculation, DailyHabit, UserChallenge, Challenge } from '../lib/supabase';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';
import {
  Trophy,
  Flame,
  Leaf,
  Calendar,
  Target,
  Award,
  Edit2,
  Save,
  X,
  Mail,
  TreePine,
  TrendingUp,
  CheckCircle2,
  Medal,
  Crown
} from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const badgeDefinitions = [
  { id: 'first_calculation', name: 'First Step', description: 'Completed first carbon calculation', icon: '🌿' },
  { id: 'week_streak', name: 'Week Warrior', description: '7-day streak', icon: '🔥' },
  { id: 'month_streak', name: 'Month Master', description: '30-day streak', icon: '⭐' },
  { id: 'first_challenge', name: 'Challenger', description: 'Completed first challenge', icon: '🏆' },
  { id: '100_points', name: 'Green Hero', description: 'Earned 100 Green Points', icon: '💚' },
  { id: '500_points', name: 'Eco Champion', description: 'Earned 500 Green Points', icon: '🌟' },
  { id: '1000_points', name: 'Planet Savior', description: 'Earned 1000 Green Points', icon: '🌍' },
  { id: 'car_free_week', name: 'Car Free', description: '7 days without car usage', icon: '🚶' },
  { id: 'zero_plastic', name: 'Plastic Free', description: 'Zero plastic for a week', icon: '♻️' },
  { id: 'tree_planter', name: 'Tree Planter', description: 'Saved equivalent of planting 10 trees', icon: '🌳' },
];

export function Profile() {
  const { user, profile, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [calculations, setCalculations] = useState<CarbonCalculation[]>([]);
  const [habits, setHabits] = useState<DailyHabit[]>([]);
  const [completedChallenges, setCompletedChallenges] = useState<(UserChallenge & { challenge: Challenge })[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const chartRef = useRef<any>(null);

  useEffect(() => {
    if (user && profile) {
      setFullName(profile.full_name || '');
      fetchAllData();
    }
  }, [user, profile]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [calcRes, habitsRes, challengesRes] = await Promise.all([
        supabase.from('carbon_calculations').select('*').eq('user_id', user?.id).order('calculation_date', { ascending: true }).limit(90),
        supabase.from('daily_habits').select('*').eq('user_id', user?.id).order('habit_date', { ascending: false }).limit(90),
        supabase.from('user_challenges').select(`*, challenge:challenges(*)`).eq('user_id', user?.id).eq('status', 'completed'),
      ]);

      setCalculations(calcRes.data || []);
      setHabits(habitsRes.data || []);
      setCompletedChallenges(challengesRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    await updateProfile({ full_name: fullName });
    setIsEditing(false);
    setSaving(false);
  };

  const totalEmission = calculations.reduce((sum, c) => sum + (c.total_emission || 0), 0);
  const totalHabits = habits.reduce((sum, h) => sum + (h.habits_completed || 0), 0);
  const treesEquivalent = Math.ceil(totalEmission / 21);

  const chartData = {
    labels: calculations.slice(-30).map(c => new Date(c.calculation_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
    datasets: [
      {
        label: 'CO₂ Emissions',
        data: calculations.slice(-30).map(c => c.total_emission),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { display: false },
      y: { display: false },
    },
  };

  const unlockedBadges = badgeDefinitions.filter(badge => {
    switch (badge.id) {
      case 'first_calculation':
        return calculations.length > 0;
      case 'week_streak':
        return (profile?.current_streak || 0) >= 7;
      case 'month_streak':
        return (profile?.current_streak || 0) >= 30;
      case 'first_challenge':
        return completedChallenges.length > 0;
      case '100_points':
        return (profile?.green_points || 0) >= 100;
      case '500_points':
        return (profile?.green_points || 0) >= 500;
      case '1000_points':
        return (profile?.green_points || 0) >= 1000;
      case 'car_free_week':
        return calculations.length >= 7 && calculations.slice(-7).every(c => (c.car_km || 0) === 0);
      case 'tree_planter':
        return treesEquivalent >= 10;
      default:
        return false;
    }
  });

  const tier = (profile?.green_points || 0) >= 1000
    ? { name: 'Platinum', icon: Crown, color: 'text-cyan-400', bg: 'bg-cyan-500/20' }
    : (profile?.green_points || 0) >= 500
    ? { name: 'Gold', icon: Medal, color: 'text-yellow-400', bg: 'bg-yellow-500/20' }
    : (profile?.green_points || 0) >= 200
    ? { name: 'Silver', icon: Medal, color: 'text-gray-300', bg: 'bg-gray-400/20' }
    : { name: 'Bronze', icon: Medal, color: 'text-amber-600', bg: 'bg-amber-600/20' };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-display font-bold text-white mb-2"
        >
          Your Profile
        </motion.h1>
        <p className="text-gray-400">View your achievements and track your environmental journey.</p>
      </div>

      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Avatar */}
          <div className="relative">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-4xl text-white font-bold shadow-glow">
              {profile?.full_name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className={`absolute -bottom-1 -right-1 w-8 h-8 rounded-full ${tier.bg} flex items-center justify-center border-2 border-gray-900`}>
              <tier.icon className={`w-4 h-4 ${tier.color}`} />
            </div>
          </div>

          {/* Info */}
          <div className="flex-1">
            {isEditing ? (
              <div className="flex items-center gap-3 mb-4">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input-field text-xl font-semibold"
                  placeholder="Your name"
                />
                <button onClick={handleSave} disabled={saving} className="btn-primary p-2">
                  <Save className="w-5 h-5" />
                </button>
                <button onClick={() => setIsEditing(false)} className="btn-secondary p-2">
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold text-white">{profile?.full_name || 'Eco Warrior'}</h2>
                <button onClick={() => setIsEditing(true)} className="p-1 rounded-lg hover:bg-white/10">
                  <Edit2 className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            )}

            <p className="text-gray-400 flex items-center gap-2 mb-1">
              <Mail className="w-4 h-4" />
              {user?.email}
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-3">
              <span className={`tier-badge ${tier.bg} ${tier.color} flex items-center gap-1`}>
                <tier.icon className="w-4 h-4" />
                {tier.name} Member
              </span>
              <span className="badge flex items-center gap-1">
                <Trophy className="w-4 h-4" />
                {profile?.green_points || 0} points
              </span>
              <span className="badge flex items-center gap-1">
                <Flame className="w-4 h-4 text-orange-400" />
                {profile?.current_streak || 0} day streak
              </span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center px-4">
              <p className="text-3xl font-bold text-white">{calculations.length}</p>
              <p className="text-sm text-gray-400">Days Tracked</p>
            </div>
            <div className="text-center px-4 border-x border-white/10">
              <p className="text-3xl font-bold text-white">{completedChallenges.length}</p>
              <p className="text-sm text-gray-400">Challenges</p>
            </div>
            <div className="text-center px-4">
              <p className="text-3xl font-bold text-white">{unlockedBadges.length}</p>
              <p className="text-sm text-gray-400">Badges</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Impact Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total CO₂ Tracked', value: `${totalEmission.toFixed(1)} kg`, icon: Leaf, color: 'text-emerald-400' },
          { label: 'Trees Equivalent', value: treesEquivalent.toString(), icon: TreePine, color: 'text-green-400' },
          { label: 'Habits Completed', value: totalHabits.toString(), icon: CheckCircle2, color: 'text-blue-400' },
          { label: 'Longest Streak', value: `${profile?.longest_streak || 0} days`, icon: Flame, color: 'text-orange-400' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="glass-card p-6"
          >
            <stat.icon className={`w-6 h-6 ${stat.color} mb-3`} />
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Emissions History Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-6"
      >
        <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          Emissions History (Last 30 Days)
        </h3>
        <div className="h-[200px]">
          <Line ref={chartRef} data={chartData} options={chartOptions} />
        </div>
      </motion.div>

      {/* Badges */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-6"
      >
        <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-400" />
          Badges ({unlockedBadges.length}/{badgeDefinitions.length})
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {badgeDefinitions.map((badge) => {
            const unlocked = unlockedBadges.some(b => b.id === badge.id);
            return (
              <div
                key={badge.id}
                className={`p-4 rounded-xl text-center transition-all ${
                  unlocked
                    ? 'bg-emerald-500/20 border border-emerald-500/30'
                    : 'bg-white/5 border border-white/10 opacity-50'
                }`}
              >
                <div className={`text-4xl mb-2 ${unlocked ? '' : 'grayscale'}`}>{badge.icon}</div>
                <p className="font-semibold text-white text-sm">{badge.name}</p>
                <p className="text-xs text-gray-400 mt-1">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-card p-6"
      >
        <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-emerald-400" />
          Recent Activity
        </h3>

        <div className="space-y-3">
          {habits.slice(0, 10).map((habit) => (
            <div
              key={habit.id}
              className="flex items-center justify-between p-3 rounded-lg bg-white/5"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <Target className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <p className="text-white text-sm">Completed {habit.habits_completed} habits</p>
                  <p className="text-xs text-gray-400">
                    {new Date(habit.habit_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </p>
                </div>
              </div>
              <span className="text-emerald-400 text-sm font-medium">+{habit.points_earned} pts</span>
            </div>
          ))}

          {habits.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              No recent activity yet. Start tracking your habits!
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
