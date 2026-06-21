import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import type { DailyHabit, CarbonCalculation, UserChallenge, Challenge } from '../lib/supabase';
import {
  TrendingUp,
  TrendingDown,
  Flame,
  Target,
  Trophy,
  Leaf,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Sparkles,
  Zap,
  Users,
  Activity
} from 'lucide-react';

export function Dashboard() {
  const { profile, user } = useAuth();
  const [todayHabits, setTodayHabits] = useState<DailyHabit | null>(null);
  const [recentCalculations, setRecentCalculations] = useState<CarbonCalculation[]>([]);
  const [activeChallenges, setActiveChallenges] = useState<(UserChallenge & { challenge: Challenge })[]>([]);
  const [weeklyData, setWeeklyData] = useState<{ date: string; emission: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchDashboardData = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];

        // Fetch today's habits
        const { data: habitsData } = await supabase
          .from('daily_habits')
          .select('*')
          .eq('user_id', user.id)
          .eq('habit_date', today)
          .maybeSingle();

        setTodayHabits(habitsData);

        // Fetch recent calculations
        const { data: calculationsData } = await supabase
          .from('carbon_calculations')
          .select('*')
          .eq('user_id', user.id)
          .order('calculation_date', { ascending: false })
          .limit(7);

        setRecentCalculations(calculationsData || []);

        // Calculate weekly data
        if (calculationsData && calculationsData.length > 0) {
          const weekly = calculationsData.map(c => ({
            date: c.calculation_date,
            emission: c.total_emission
          })).reverse();
          setWeeklyData(weekly);
        }

        // Fetch active challenges with challenge details
        const { data: challengesData } = await supabase
          .from('user_challenges')
          .select(`
            *,
            challenge:challenges(*)
          `)
          .eq('user_id', user.id)
          .eq('status', 'active')
          .limit(3);

        setActiveChallenges(challengesData || []);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  const habitsCompleted = todayHabits?.habits_completed || 0;
  const totalHabits = 6;
  const todayEmission = recentCalculations[0]?.total_emission || 0;
  const yesterdayEmission = recentCalculations[1]?.total_emission || 0;
  const emissionChange = yesterdayEmission > 0
    ? (((yesterdayEmission - todayEmission) / yesterdayEmission) * 100).toFixed(1)
    : 0;

  const quickStats = [
    {
      label: 'Green Points',
      value: profile?.green_points || 0,
      icon: Trophy,
      color: 'from-emerald-500/20 to-emerald-600/20',
      textColor: 'text-emerald-400',
    },
    {
      label: 'Current Streak',
      value: `${profile?.current_streak || 0} days`,
      icon: Flame,
      color: 'from-orange-500/20 to-red-500/20',
      textColor: 'text-orange-400',
    },
    {
      label: "Today's CO₂",
      value: `${todayEmission.toFixed(1)} kg`,
      icon: Leaf,
      color: 'from-green-500/20 to-emerald-500/20',
      textColor: 'text-green-400',
      change: emissionChange,
    },
    {
      label: 'Habits Done',
      value: `${habitsCompleted}/${totalHabits}`,
      icon: Target,
      color: 'from-blue-500/20 to-cyan-500/20',
      textColor: 'text-blue-400',
    },
  ];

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
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-display font-bold text-white"
          >
            Welcome back, {profile?.full_name?.split(' ')[0] || 'Eco Warrior'}
          </motion.h1>
          <p className="text-gray-400 mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/app/calculator" className="btn-secondary flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Log Today
          </Link>
          <Link to="/app/insights" className="btn-primary flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            AI Insights
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`glass-card p-6 bg-gradient-to-br ${stat.color}`}
          >
            <div className="flex items-start justify-between mb-4">
              <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
              {stat.change !== undefined && (
                <div className={`flex items-center gap-1 text-sm ${
                  Number(stat.change) >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}>
                  {Number(stat.change) >= 0 ? (
                    <TrendingDown className="w-4 h-4" />
                  ) : (
                    <TrendingUp className="w-4 h-4" />
                  )}
                  {Math.abs(Number(stat.change))}%
                </div>
              )}
            </div>
            <p className="text-3xl font-bold text-white mb-1">{stat.value}</p>
            <p className="text-sm text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Habits */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass-card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400" />
              Today's Eco Habits
            </h2>
            <Link to="/app/habits" className="text-emerald-400 text-sm hover:text-emerald-300 flex items-center gap-1">
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { key: 'reusable_bottle', label: 'Used reusable bottle', icon: '🍶' },
              { key: 'walked_instead_drive', label: 'Walked instead of driving', icon: '🚶' },
              { key: 'lights_off', label: 'Turned off unused lights', icon: '💡' },
              { key: 'no_plastic_bags', label: 'Avoided plastic bags', icon: '🛍️' },
              { key: 'public_transport', label: 'Used public transport', icon: '🚌' },
              { key: 'water_conserved', label: 'Conserved water', icon: '💧' },
            ].map((habit) => (
              <div
                key={habit.key}
                className={`p-4 rounded-xl border transition-all duration-300 ${
                  todayHabits?.[habit.key as keyof DailyHabit]
                    ? 'bg-emerald-500/20 border-emerald-500/30'
                    : 'bg-white/5 border-white/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{habit.icon}</span>
                  <div className="flex-1 min-w-0">
                    {todayHabits?.[habit.key as keyof DailyHabit] && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    )}
                  </div>
                </div>
                <p className="text-sm text-gray-300 mt-2 truncate">{habit.label}</p>
              </div>
            ))}
          </div>

          {habitsCompleted > 0 && (
            <div className="mt-6 pt-6 border-t border-white/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Daily Progress</span>
                <span className="text-sm text-emerald-400 font-medium">
                  {Math.round((habitsCompleted / totalHabits) * 100)}%
                </span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${(habitsCompleted / totalHabits) * 100}%` }}
                />
              </div>
            </div>
          )}
        </motion.div>

        {/* Streak Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6 bg-gradient-to-br from-orange-500/10 to-red-500/10"
        >
          <div className="text-center">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center"
            >
              <Flame className="w-10 h-10 text-white" />
            </motion.div>
            <p className="text-4xl font-bold text-white mb-1">{profile?.current_streak || 0}</p>
            <p className="text-gray-400">Day Streak</p>
            {profile?.current_streak && profile.current_streak >= 7 && (
              <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm">
                <Trophy className="w-4 h-4" />
                Week Champion
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Active Challenges */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-400" />
            Active Challenges
          </h2>
          <Link to="/app/challenges" className="text-emerald-400 text-sm hover:text-emerald-300 flex items-center gap-1">
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {activeChallenges.length > 0 ? (
          <div className="space-y-4">
            {activeChallenges.map((uc) => (
              <div
                key={uc.id}
                className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center text-2xl">
                    {uc.challenge?.icon === 'leaf' && '🌿'}
                    {uc.challenge?.icon === 'recycle' && '♻️'}
                    {uc.challenge?.icon === 'bus' && '🚌'}
                    {uc.challenge?.icon === 'zap' && '⚡'}
                    {uc.challenge?.icon === 'droplet' && '💧'}
                    {uc.challenge?.icon === 'package' && '📦'}
                  </div>
                  <div>
                    <p className="font-semibold text-white">{uc.challenge?.name}</p>
                    <p className="text-sm text-gray-400">
                      Day {Math.ceil((new Date().getTime() - new Date(uc.started_at).getTime()) / (1000 * 60 * 60 * 24))} of {uc.challenge?.duration_days}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-emerald-400 font-medium">{uc.progress}% complete</p>
                  <div className="w-32 mt-2 progress-bar">
                    <div className="progress-bar-fill" style={{ width: `${uc.progress}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Target className="w-12 h-12 mx-auto mb-4 text-gray-600" />
            <p className="text-gray-400 mb-4">No active challenges yet</p>
            <Link to="/app/challenges" className="btn-primary inline-flex items-center gap-2">
              Browse Challenges
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/app/twin" className="glass-card p-6 hover:border-emerald-500/30 transition-all group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
              <Zap className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h3 className="font-semibold text-white group-hover:text-emerald-400 transition-colors">
                Carbon Twin
              </h3>
              <p className="text-sm text-gray-400">See your future impact</p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-600 ml-auto group-hover:text-emerald-400 transition-colors" />
          </div>
        </Link>

        <Link to="/app/battle" className="glass-card p-6 hover:border-emerald-500/30 transition-all group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h3 className="font-semibold text-white group-hover:text-emerald-400 transition-colors">
                Carbon Battle
              </h3>
              <p className="text-sm text-gray-400">Compete with friends</p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-600 ml-auto group-hover:text-emerald-400 transition-colors" />
          </div>
        </Link>

        <Link to="/app/wrapped" className="glass-card p-6 hover:border-emerald-500/30 transition-all group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500/20 to-orange-500/20 flex items-center justify-center">
              <Leaf className="w-6 h-6 text-yellow-400" />
            </div>
            <div>
              <h3 className="font-semibold text-white group-hover:text-emerald-400 transition-colors">
                Sustainability Wrapped
              </h3>
              <p className="text-sm text-gray-400">Your yearly report</p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-600 ml-auto group-hover:text-emerald-400 transition-colors" />
          </div>
        </Link>
      </div>

      {/* Weekly Chart Preview */}
      {weeklyData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              Weekly Emissions
            </h2>
            <Link to="/app/analytics" className="text-emerald-400 text-sm hover:text-emerald-300 flex items-center gap-1">
              Detailed Analytics
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex items-end gap-2 h-40">
            {weeklyData.map((day, index) => {
              const maxEmission = Math.max(...weeklyData.map(d => d.emission), 1);
              const height = (day.emission / maxEmission) * 100;
              return (
                <motion.div
                  key={day.date}
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(height, 5)}%` }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  className="flex-1 bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-lg relative group"
                >
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800 px-2 py-1 rounded text-xs text-white whitespace-nowrap">
                    {day.emission.toFixed(1)} kg
                  </div>
                </motion.div>
              );
            })}
          </div>
          <div className="flex gap-2 mt-2">
            {weeklyData.map((day) => (
              <div key={day.date} className="flex-1 text-center">
                <p className="text-xs text-gray-500">
                  {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
