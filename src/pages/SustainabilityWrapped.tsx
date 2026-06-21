import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import type { CarbonCalculation, DailyHabit, UserChallenge } from '../lib/supabase';
import {
  Leaf,
  TreePine,
  Trophy,
  Target,
  Flame,
  Star,
  Sparkles,
  Share2,
  ChevronLeft,
  ChevronRight,
  Award,
  Calendar,
  Heart,
  Gift,
  Play
} from 'lucide-react';

export function SustainabilityWrapped() {
  const { user, profile } = useAuth();
  const [calculations, setCalculations] = useState<CarbonCalculation[]>([]);
  const [habits, setHabits] = useState<DailyHabit[]>([]);
  const [challenges, setChallenges] = useState<UserChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user]);

  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setCurrentSlide(prev => (prev + 1) % slides.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isPlaying]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const yearStart = new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];

      const [calcRes, habitsRes, challengesRes] = await Promise.all([
        supabase.from('carbon_calculations').select('*').eq('user_id', user?.id).gte('calculation_date', yearStart).order('calculation_date', { ascending: true }),
        supabase.from('daily_habits').select('*').eq('user_id', user?.id).gte('habit_date', yearStart).order('habit_date', { ascending: false }),
        supabase.from('user_challenges').select('*').eq('user_id', user?.id).eq('status', 'completed'),
      ]);

      setCalculations(calcRes.data || []);
      setHabits(habitsRes.data || []);
      setChallenges(challengesRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  // Calculate all the stats
  const totalEmission = calculations.reduce((sum, c) => sum + (c.total_emission || 0), 0);
  const totalDaysTracked = calculations.length;
  const avgDailyEmission = totalDaysTracked > 0 ? totalEmission / totalDaysTracked : 0;
  const totalHabitsCompleted = habits.reduce((sum, h) => sum + (h.habits_completed || 0), 0);
  const totalPoints = habits.reduce((sum, h) => sum + (h.points_earned || 0), 0);
  const treesEquivalent = Math.ceil(totalEmission / 21);

  // Monthly breakdown
  const monthlyData = Array.from({ length: 12 }).map((_, i) => {
    const month = new Date(new Date().getFullYear(), i, 1);
    const monthName = month.toLocaleString('default', { month: 'long' });
    const monthCalcs = calculations.filter(c => new Date(c.calculation_date).getMonth() === i);
    const monthEmission = monthCalcs.reduce((sum, c) => sum + (c.total_emission || 0), 0);
    const monthHabits = habits.filter(h => new Date(h.habit_date).getMonth() === i);
    return {
      month: monthName,
      emission: monthEmission,
      habits: monthHabits.reduce((sum, h) => sum + (h.habits_completed || 0), 0),
    };
  });

  // Top months
  const bestMonth = monthlyData.reduce((best, m) => m.emission > 0 && (best.emission === 0 || m.emission < best.emission) ? m : best, monthlyData[0]);

  // Top habit
  const habitCounts = {
    reusable_bottle: habits.filter(h => h.reusable_bottle).length,
    walked_instead_drive: habits.filter(h => h.walked_instead_drive).length,
    lights_off: habits.filter(h => h.lights_off).length,
    no_plastic_bags: habits.filter(h => h.no_plastic_bags).length,
    public_transport: habits.filter(h => h.public_transport).length,
    water_conserved: habits.filter(h => h.water_conserved).length,
  };
  const topHabit = Object.entries(habitCounts).sort((a, b) => b[1] - a[1])[0];
  const habitLabels: Record<string, string> = {
    reusable_bottle: 'Used reusable bottle',
    walked_instead_drive: 'Walked instead of driving',
    lights_off: 'Turned off unused lights',
    no_plastic_bags: 'Avoided plastic bags',
    public_transport: 'Used public transport',
    water_conserved: 'Conserved water',
  };

  const slides = [
    {
      title: `Your ${new Date().getFullYear()} in Green`,
      subtitle: 'Sustainability Wrapped',
      content: (
        <div className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.3 }}
            className="text-8xl mb-6"
          >
            🌿
          </motion.div>
          <p className="text-2xl text-gray-300">Let's look back at your eco journey this year</p>
        </div>
      ),
      bg: 'from-emerald-600 to-teal-700',
    },
    {
      title: 'Days of Impact',
      subtitle: `${totalDaysTracked} days tracked`,
      content: (
        <div className="text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-9xl font-bold gradient-text mb-6"
          >
            {totalDaysTracked}
          </motion.div>
          <p className="text-xl text-gray-300">days of tracking your carbon footprint</p>
          <div className="mt-8 flex justify-center gap-2">
            {Array.from({ length: Math.min(totalDaysTracked, 30) }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.02 }}
                className="w-3 h-3 rounded-full bg-emerald-500"
              />
            ))}
            {totalDaysTracked > 30 && <span className="text-gray-400">+{totalDaysTracked - 30}</span>}
          </div>
        </div>
      ),
      bg: 'from-green-600 to-emerald-700',
    },
    {
      title: 'Your Carbon Story',
      subtitle: 'Total emissions tracked',
      content: (
        <div className="text-center">
          <Leaf className="w-16 h-16 mx-auto mb-6 text-white/80" />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-7xl font-bold text-white mb-4"
          >
            {totalEmission.toFixed(0)} kg
          </motion.div>
          <p className="text-xl text-gray-200">CO₂ tracked this year</p>
          <p className="text-gray-400 mt-4">
            Average: {avgDailyEmission.toFixed(1)} kg/day
          </p>
        </div>
      ),
      bg: 'from-teal-600 to-cyan-700',
    },
    {
      title: 'Tree Hugger',
      subtitle: 'Your forest impact',
      content: (
        <div className="text-center">
          <TreePine className="w-16 h-16 mx-auto mb-6 text-white/80" />
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-7xl font-bold text-white mb-4"
          >
            {treesEquivalent}
          </motion.div>
          <p className="text-xl text-gray-200">trees worth of CO₂ processed</p>
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: Math.min(treesEquivalent, 12) }).map((_, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="text-3xl"
              >
                🌳
              </motion.span>
            ))}
          </div>
        </div>
      ),
      bg: 'from-green-700 to-emerald-800',
    },
    {
      title: 'Habit Hero',
      subtitle: 'Your eco habits',
      content: (
        <div className="text-center">
          <Target className="w-16 h-16 mx-auto mb-6 text-white/80" />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-7xl font-bold text-white mb-4"
          >
            {totalHabitsCompleted}
          </motion.div>
          <p className="text-xl text-gray-200">eco-habits completed</p>
          <div className="mt-8 glass p-4 rounded-xl inline-block">
            <p className="text-gray-400 text-sm mb-2">Your top habit:</p>
            <p className="text-white font-semibold">{habitLabels[topHabit?.[0] || 'reusable_bottle']}</p>
            <p className="text-emerald-400">{topHabit?.[1] || 0} times</p>
          </div>
        </div>
      ),
      bg: 'from-purple-600 to-indigo-700',
    },
    {
      title: 'Point Break',
      subtitle: 'Green Points earned',
      content: (
        <div className="text-center">
          <Trophy className="w-16 h-16 mx-auto mb-6 text-white/80" />
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-7xl font-bold text-white mb-4"
          >
            {totalPoints + (profile?.green_points || 0)}
          </motion.div>
          <p className="text-xl text-gray-200">Green Points earned all-time</p>
          <p className="text-gray-400 mt-4">
            Level: {profile?.green_points && profile.green_points >= 1000 ? 'Platinum' : profile?.green_points && profile.green_points >= 500 ? 'Gold' : profile?.green_points && profile.green_points >= 200 ? 'Silver' : 'Bronze'}
          </p>
        </div>
      ),
      bg: 'from-yellow-600 to-orange-700',
    },
    {
      title: 'Challenge Accepted',
      subtitle: 'Challenges completed',
      content: (
        <div className="text-center">
          <Award className="w-16 h-16 mx-auto mb-6 text-white/80" />
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="text-7xl font-bold text-white mb-4"
          >
            {challenges.length}
          </motion.div>
          <p className="text-xl text-gray-200">challenges completed</p>
        </div>
      ),
      bg: 'from-pink-600 to-rose-700',
    },
    {
      title: 'Streak Master',
      subtitle: 'Your dedication',
      content: (
        <div className="text-center">
          <Flame className="w-16 h-16 mx-auto mb-6 text-white/80" />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-7xl font-bold text-white mb-4"
          >
            {profile?.longest_streak || 0}
          </motion.div>
          <p className="text-xl text-gray-200">days longest streak</p>
          <p className="text-gray-400 mt-4">
            {profile?.current_streak && profile.current_streak >= 7 ? '🔥 On fire!' : 'Keep going!'}
          </p>
        </div>
      ),
      bg: 'from-orange-600 to-red-700',
    },
    {
      title: 'Your Best Month',
      subtitle: 'Peak performance',
      content: (
        <div className="text-center">
          <Star className="w-16 h-16 mx-auto mb-6 text-white/80" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl font-bold text-white mb-4"
          >
            {bestMonth?.month || 'N/A'}
          </motion.div>
          <p className="text-xl text-gray-200">
            {bestMonth?.emission.toFixed(0) || 0} kg CO₂
          </p>
          <p className="text-gray-400 mt-2">
            {bestMonth?.habits || 0} habits completed
          </p>
        </div>
      ),
      bg: 'from-emerald-600 to-green-700',
    },
    {
      title: 'Final Summary',
      subtitle: `${new Date().getFullYear()} Impact`,
      content: (
        <div className="space-y-4">
          {[
            { icon: Calendar, value: totalDaysTracked, label: 'Days Tracked' },
            { icon: TreePine, value: treesEquivalent, label: 'Trees Equivalent' },
            { icon: Target, value: totalHabitsCompleted, label: 'Habits Done' },
            { icon: Trophy, value: challenges.length, label: 'Challenges Won' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-4 glass p-4 rounded-xl"
            >
              <stat.icon className="w-8 h-8 text-white/80" />
              <span className="text-3xl font-bold text-white">{stat.value}</span>
              <span className="text-gray-300">{stat.label}</span>
            </motion.div>
          ))}
        </div>
      ),
      bg: 'from-teal-600 to-emerald-700',
    },
    {
      title: 'Thank You!',
      subtitle: 'For making a difference',
      content: (
        <div className="text-center">
          <Heart className="w-16 h-16 mx-auto mb-6 text-white/80" />
          <p className="text-2xl text-gray-200 mb-8">
            Every small action counts. Together, we're building a greener future.
          </p>
          <div className="flex justify-center gap-4">
            <button className="btn-secondary flex items-center gap-2">
              <Share2 className="w-4 h-4" />
              Share
            </button>
            <Link to="/app/dashboard" className="btn-primary flex items-center gap-2">
              Continue Journey
            </Link>
          </div>
        </div>
      ),
      bg: 'from-emerald-500 to-teal-600',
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

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div className="min-h-[90vh] flex flex-col">
      {/* Controls */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-display font-bold text-white mb-2"
          >
            Sustainability Wrapped
          </motion.h1>
          <p className="text-gray-400">Your eco journey in {new Date().getFullYear()}</p>
        </div>
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            isPlaying
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : 'bg-white/10 text-gray-300'
          }`}
        >
          {isPlaying ? (
            <><Star className="w-4 h-4 animate-pulse" /> Playing</>
          ) : (
            <><Play className="w-4 h-4" /> Auto-Play</>
          )}
        </button>
      </div>

      {/* Slides */}
      <div className="flex-1 relative overflow-hidden rounded-3xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.5 }}
            className={`absolute inset-0 bg-gradient-to-br ${slides[currentSlide].bg} p-8 md:p-12 flex flex-col`}
          >
            {/* Header */}
            <div className="mb-8">
              <p className="text-white/80 text-sm uppercase tracking-wider mb-2">
                {slides[currentSlide].subtitle}
              </p>
              <h2 className="text-4xl md:text-5xl font-display font-bold text-white">
                {slides[currentSlide].title}
              </h2>
            </div>

            {/* Content */}
            <div className="flex-1 flex items-center justify-center">
              {slides[currentSlide].content}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
          <button
            onClick={prevSlide}
            className="p-3 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>

          <div className="flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === currentSlide ? 'w-8 bg-white' : 'bg-white/40'
                }`}
              />
            ))}
          </div>

          <button
            onClick={nextSlide}
            className="p-3 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
          >
            <ChevronRight className="w-6 h-6 text-white" />
          </button>
        </div>
      </div>

      {/* No Data State */}
      {totalDaysTracked === 0 && (
        <div className="glass-card p-12 text-center mt-6">
          <Sparkles className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <p className="text-gray-400 mb-4">
            Start tracking your carbon footprint to see your Sustainability Wrapped!
          </p>
          <Link to="/app/calculator" className="btn-primary inline-flex items-center gap-2">
            Start Tracking
            <Gift className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
