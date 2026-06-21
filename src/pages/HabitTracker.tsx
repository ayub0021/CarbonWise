import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import type { DailyHabit } from '../lib/supabase';
import {
  CheckCircle2,
  Circle,
  Flame,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Target,
  Droplets,
  Sun,
  Wind,
  Flower2,
  Recycle,
  Award
} from 'lucide-react';

const habitDefinitions = [
  {
    key: 'reusable_bottle',
    label: 'Used a reusable water bottle',
    description: 'Avoid single-use plastic bottles',
    icon: Droplets,
    points: 10,
    color: 'from-blue-500/20 to-cyan-500/20',
    iconColor: 'text-blue-400',
  },
  {
    key: 'walked_instead_drive',
    label: 'Walked or cycled instead of driving',
    description: 'Chose eco-friendly transportation',
    icon: Wind,
    points: 15,
    color: 'from-green-500/20 to-emerald-500/20',
    iconColor: 'text-green-400',
  },
  {
    key: 'lights_off',
    label: 'Turned off unused lights',
    description: 'Conserved energy at home',
    icon: Sun,
    points: 5,
    color: 'from-yellow-500/20 to-orange-500/20',
    iconColor: 'text-yellow-400',
  },
  {
    key: 'no_plastic_bags',
    label: 'Avoided plastic bags',
    description: 'Used reusable bags for shopping',
    icon: Flower2,
    points: 10,
    color: 'from-pink-500/20 to-rose-500/20',
    iconColor: 'text-pink-400',
  },
  {
    key: 'public_transport',
    label: 'Used public transportation',
    description: 'Reduced personal vehicle usage',
    icon: Recycle,
    points: 15,
    color: 'from-purple-500/20 to-violet-500/20',
    iconColor: 'text-purple-400',
  },
  {
    key: 'water_conserved',
    label: 'Conserved water',
    description: 'Took shorter showers or fixed leaks',
    icon: Droplets,
    points: 10,
    color: 'from-cyan-500/20 to-teal-500/20',
    iconColor: 'text-cyan-400',
  },
];

export function HabitTracker() {
  const { user, profile, updateProfile } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [habits, setHabits] = useState<DailyHabit | null>(null);
  const [habitHistory, setHabitHistory] = useState<DailyHabit[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchHabits();
      fetchHistory();
    }
  }, [user, selectedDate]);

  const fetchHabits = async () => {
    const dateStr = selectedDate.toISOString().split('T')[0];
    const { data } = await supabase
      .from('daily_habits')
      .select('*')
      .eq('user_id', user?.id)
      .eq('habit_date', dateStr)
      .maybeSingle();
    setHabits(data);
    setLoading(false);
  };

  const fetchHistory = async () => {
    const { data } = await supabase
      .from('daily_habits')
      .select('*')
      .eq('user_id', user?.id)
      .order('habit_date', { ascending: false })
      .limit(30);
    setHabitHistory(data || []);
  };

  const toggleHabit = async (habitKey: string) => {
    if (!user || updating) return;
    setUpdating(habitKey);

    const dateStr = selectedDate.toISOString().split('T')[0];
    const currentValue = habits?.[habitKey as keyof DailyHabit] as boolean;
    const newValue = !currentValue;

    const habitUpdates = {
      user_id: user.id,
      habit_date: dateStr,
      [habitKey]: newValue,
      habits_completed: 0,
      points_earned: 0,
    };

    const allHabitKeys = habitDefinitions.map(h => h.key);
    let completed = 0;
    let points = 0;

    allHabitKeys.forEach(key => {
      const habitDef = habitDefinitions.find(h => h.key === key);
      if (key === habitKey) {
        if (newValue) {
          completed++;
          points += habitDef?.points || 0;
        }
      } else if (habits?.[key as keyof DailyHabit]) {
        completed++;
        points += habitDef?.points || 0;
      }
    });

    const { error } = await supabase
      .from('daily_habits')
      .upsert({
        ...habitUpdates,
        habits_completed: completed,
        points_earned: points,
      }, { onConflict: 'user_id,habit_date' });

    if (!error) {
      await fetchHabits();
      await fetchHistory();

      if (newValue) {
        const newPoints = (profile?.green_points || 0) + (habitDefinitions.find(h => h.key === habitKey)?.points || 10);
        await updateProfile({ green_points: newPoints });
      }

      await updateStreak();
    }

    setUpdating(null);
  };

  const updateStreak = async () => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    const todayHabits = await supabase
      .from('daily_habits')
      .select('*')
      .eq('user_id', user?.id)
      .eq('habit_date', today)
      .maybeSingle();

    const yesterdayHabits = await supabase
      .from('daily_habits')
      .select('*')
      .eq('user_id', user?.id)
      .eq('habit_date', yesterday)
      .maybeSingle();

    if (todayHabits.data?.habits_completed >= 1) {
      let newStreak = 1;

      if (yesterdayHabits.data?.habits_completed >= 1) {
        newStreak = (profile?.current_streak || 0) + 1;
      }

      const longestStreak = Math.max(newStreak, profile?.longest_streak || 0);
      await updateProfile({
        current_streak: newStreak,
        longest_streak: longestStreak,
        last_activity_date: today
      });
    }
  };

  const changeDate = (days: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const isToday = selectedDate.toDateString() === new Date().toDateString();
  const completedCount = habits?.habits_completed || 0;
  const totalPoints = habits?.points_earned || 0;
  const progress = (completedCount / habitDefinitions.length) * 100;

  return (
    <div className="space-y-8">
      <div>
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-display font-bold text-white mb-2"
        >
          Daily Habit Tracker
        </motion.h1>
        <p className="text-gray-400">Build eco-friendly habits and earn Green Points every day.</p>
      </div>

      {/* Date Navigation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-4"
      >
        <div className="flex items-center justify-between">
          <button
            onClick={() => changeDate(-1)}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-400" />
          </button>
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-emerald-400" />
            <div className="text-center">
              <p className="text-lg font-semibold text-white">
                {selectedDate.toLocaleDateString('en-US', { weekday: 'long' })}
              </p>
              <p className="text-sm text-gray-400">
                {selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
          </div>
          <button
            onClick={() => changeDate(1)}
            disabled={isToday}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-30"
          >
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        {!isToday && (
          <p className="text-center text-sm text-yellow-400 mt-2">
            Viewing past habits. Toggle to mark habits for this date.
          </p>
        )}
      </motion.div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center">
              <Target className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Completed</p>
              <p className="text-2xl font-bold text-white">{completedCount}/{habitDefinitions.length}</p>
            </div>
          </div>
          <div className="mt-4 progress-bar">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="progress-bar-fill"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500/20 to-orange-500/20 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Points Earned Today</p>
              <p className="text-2xl font-bold text-white">{totalPoints}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/20 to-red-500/20 flex items-center justify-center">
              <Flame className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Current Streak</p>
              <p className="text-2xl font-bold text-white">{profile?.current_streak || 0} days</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Habits Grid */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {habitDefinitions.map((habit, index) => {
            const isCompleted = habits?.[habit.key as keyof DailyHabit] as boolean;
            const Icon = habit.icon;

            return (
              <motion.div
                key={habit.key}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <button
                  onClick={() => toggleHabit(habit.key)}
                  disabled={updating !== null && updating !== habit.key}
                  className={`w-full glass-card p-6 text-left transition-all duration-300 hover:scale-[1.02] ${
                    isCompleted
                      ? 'border-emerald-500/30 bg-emerald-500/10'
                      : 'hover:border-white/20'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${habit.color} flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${habit.iconColor}`} />
                    </div>
                    <AnimatePresence mode="wait">
                      {isCompleted ? (
                        <motion.div
                          key="checked"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        >
                          <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="unchecked"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        >
                          <Circle className="w-6 h-6 text-gray-600" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <h3 className="font-semibold text-white mb-1">{habit.label}</h3>
                  <p className="text-sm text-gray-400 mb-3">{habit.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-emerald-400 font-medium">+{habit.points} points</span>
                    {updating === habit.key && (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full"
                      />
                    )}
                  </div>
                </button>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Weekly Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-emerald-400" />
          Last 7 Days
        </h2>

        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 7 }).map((_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i));
            const dateStr = date.toISOString().split('T')[0];
            const dayHabits = habitHistory.find(h => h.habit_date === dateStr);
            const completed = dayHabits?.habits_completed || 0;
            const isToday = i === 6;

            return (
              <div
                key={i}
                className={`text-center p-3 rounded-xl ${
                  isToday ? 'bg-emerald-500/20 border border-emerald-500/30' : 'bg-white/5'
                }`}
              >
                <p className="text-xs text-gray-400 mb-2">
                  {date.toLocaleDateString('en-US', { weekday: 'short' })}
                </p>
                <div className="w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-2" style={{
                  background: completed > 0
                    ? `linear-gradient(135deg, rgba(16, 185, 129, ${completed / 6 * 0.8 + 0.1}) 0%, rgba(16, 185, 129, ${completed / 6 * 0.4 + 0.1}) 100%)`
                    : 'rgba(255, 255, 255, 0.05)'
                }}>
                  <span className="text-sm font-semibold text-white">{completed}</span>
                </div>
                <p className="text-xs text-gray-500">{dayHabits?.points_earned || 0} pts</p>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Achievements */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-400" />
          Streak Achievements
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { days: 3, label: '3 Day Streak', icon: '🔥' },
            { days: 7, label: 'Week Champion', icon: '⭐' },
            { days: 30, label: 'Month Master', icon: '🏆' },
            { days: 100, label: 'Century Hero', icon: '👑' },
          ].map((achievement) => {
            const unlocked = (profile?.current_streak || 0) >= achievement.days;
            return (
              <div
                key={achievement.days}
                className={`text-center p-4 rounded-xl transition-all ${
                  unlocked
                    ? 'bg-emerald-500/20 border border-emerald-500/30'
                    : 'bg-white/5 border border-white/10 opacity-50'
                }`}
              >
                <div className="text-4xl mb-2" style={{ filter: unlocked ? 'none' : 'grayscale(100%)' }}>
                  {achievement.icon}
                </div>
                <p className="font-semibold text-white text-sm">{achievement.label}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {unlocked ? 'Unlocked!' : `${achievement.days - (profile?.current_streak || 0)} days left`}
                </p>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
