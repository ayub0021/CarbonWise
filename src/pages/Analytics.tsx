import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import type { CarbonCalculation, DailyHabit } from '../lib/supabase';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler, ArcElement } from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Activity,
  Car,
  Thermometer,
  Trash2,
  TreePine,
  Target,
  Award,
  Droplets
} from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler, ArcElement);

export function Analytics() {
  const { user } = useAuth();
  const [calculations, setCalculations] = useState<CarbonCalculation[]>([]);
  const [habits, setHabits] = useState<DailyHabit[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('30d');
  const chartRef = useRef<any>(null);
  const habitChartRef = useRef<any>(null);
  const categoryChartRef = useRef<any>(null);

  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user, dateRange]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const daysAgo = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - daysAgo);

      const [calcRes, habitsRes] = await Promise.all([
        supabase.from('carbon_calculations').select('*').eq('user_id', user?.id).gte('calculation_date', startDate.toISOString().split('T')[0]).order('calculation_date', { ascending: true }),
        supabase.from('daily_habits').select('*').eq('user_id', user?.id).gte('habit_date', startDate.toISOString().split('T')[0]).order('habit_date', { ascending: true }),
      ]);

      setCalculations(calcRes.data || []);
      setHabits(habitsRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  const emissionsChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top' as const, labels: { color: '#9ca3af' } },
      title: { display: false },
    },
    scales: {
      x: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,0.05)' }, title: { display: true, text: 'kg CO₂', color: '#9ca3af' } },
    },
  };

  const habitsChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      x: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#9ca3af', stepSize: 1 }, grid: { color: 'rgba(255,255,255,0.05)' }, max: 6 },
    },
  };

  const calculateStats = () => {
    const avgEmission = calculations.length > 0
      ? calculations.reduce((sum, c) => sum + (c.total_emission || 0), 0) / calculations.length
      : 0;

    const totalTransport = calculations.reduce((sum, c) => sum + (c.car_km || 0) * 0.21 + (c.bus_km || 0) * 0.089 + (c.train_km || 0) * 0.041 + (c.flight_km || 0) * 0.255, 0);
    const totalEnergy = calculations.reduce((sum, c) => sum + (c.ac_hours || 0) * 0.5 + (c.fan_hours || 0) * 0.05 + (c.tv_hours || 0) * 0.1 + (c.laptop_hours || 0) * 0.03, 0);
    const totalWaste = calculations.reduce((sum, c) => sum + (c.plastic_items || 0) * 0.1 - (c.recycling_sessions || 0) * 0.2, 0);

    const totalHabitsCompleted = habits.reduce((sum, h) => sum + (h.habits_completed || 0), 0);
    const totalPoints = habits.reduce((sum, h) => sum + (h.points_earned || 0), 0);

    const bestDay = calculations.length > 0
      ? calculations.reduce((best, c) => (c.total_emission < best.total_emission ? c : best), calculations[0])
      : null;

    const worstDay = calculations.length > 0
      ? calculations.reduce((worst, c) => (c.total_emission > worst.total_emission ? c : worst), calculations[0])
      : null;

    return {
      avgEmission,
      totalTransport,
      totalEnergy,
      totalWaste,
      totalHabitsCompleted,
      totalPoints,
      bestDay,
      worstDay,
      totalDays: calculations.length,
    };
  };

  const stats = calculateStats();

  const emissionsChartData = {
    labels: calculations.map(c => new Date(c.calculation_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
    datasets: [
      {
        label: 'Daily CO₂ Emissions',
        data: calculations.map(c => c.total_emission),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Transport',
        data: calculations.map(c => (c.car_km || 0) * 0.21 + (c.bus_km || 0) * 0.089 + (c.train_km || 0) * 0.041 + (c.flight_km || 0) * 0.255),
        borderColor: '#3b82f6',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        tension: 0.4,
      },
      {
        label: 'Energy',
        data: calculations.map(c => (c.ac_hours || 0) * 0.5 + (c.fan_hours || 0) * 0.05 + (c.tv_hours || 0) * 0.1 + (c.laptop_hours || 0) * 0.03),
        borderColor: '#f59e0b',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        tension: 0.4,
      },
    ],
  };

  const habitsChartData = {
    labels: habits.map(h => new Date(h.habit_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
    datasets: [
      {
        label: 'Habits Completed',
        data: habits.map(h => h.habits_completed),
        backgroundColor: 'rgba(16, 185, 129, 0.5)',
        borderColor: '#10b981',
        borderWidth: 2,
        borderRadius: 8,
      },
    ],
  };

  const categoryChartData = {
    labels: ['Transport', 'Energy', 'Waste'],
    datasets: [
      {
        data: [stats.totalTransport, stats.totalEnergy, Math.max(0, stats.totalWaste)],
        backgroundColor: ['#3b82f6', '#f59e0b', '#ef4444'],
        borderColor: ['#3b82f6', '#f59e0b', '#ef4444'],
        borderWidth: 1,
      },
    ],
  };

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
      <div className="flex items-center justify-between">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-display font-bold text-white mb-2"
          >
            Analytics Dashboard
          </motion.h1>
          <p className="text-gray-400">Track your progress and understand your environmental impact.</p>
        </div>
        <div className="flex gap-2">
          {['7d', '30d', '90d'].map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range as typeof dateRange)}
              className={`px-4 py-2 rounded-lg text-sm transition-all ${
                dateRange === range
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[
          { label: 'Avg Daily', value: `${stats.avgEmission.toFixed(1)} kg`, icon: Activity, color: 'from-emerald-500/20 to-teal-500/20', iconColor: 'text-emerald-400' },
          { label: 'Transport CO₂', value: `${stats.totalTransport.toFixed(1)} kg`, icon: Car, color: 'from-blue-500/20 to-cyan-500/20', iconColor: 'text-blue-400' },
          { label: 'Energy CO₂', value: `${stats.totalEnergy.toFixed(1)} kg`, icon: Thermometer, color: 'from-yellow-500/20 to-orange-500/20', iconColor: 'text-yellow-400' },
          { label: 'Habits Done', value: stats.totalHabitsCompleted.toString(), icon: Target, color: 'from-purple-500/20 to-pink-500/20', iconColor: 'text-purple-400' },
          { label: 'Points Earned', value: stats.totalPoints.toString(), icon: Award, color: 'from-green-500/20 to-emerald-500/20', iconColor: 'text-green-400' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`glass-card p-6 bg-gradient-to-br ${stat.color}`}
          >
            <stat.icon className={`w-6 h-6 ${stat.iconColor} mb-3`} />
            <p className="text-2xl font-bold text-white mb-1">{stat.value}</p>
            <p className="text-sm text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Emissions Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-6"
      >
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-emerald-400" />
          Emissions Over Time
        </h2>
        <div className="h-[350px]">
          <Line ref={chartRef} data={emissionsChartData} options={emissionsChartOptions} />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Habits Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-400" />
            Daily Habits Progress
          </h2>
          <div className="h-[250px]">
            <Bar ref={habitChartRef} data={habitsChartData} options={habitsChartOptions} />
          </div>
        </motion.div>

        {/* Category Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <Droplets className="w-5 h-5 text-teal-400" />
            Emission Categories
          </h2>
          <div className="h-[250px] flex items-center justify-center">
            <Doughnut ref={categoryChartRef} data={categoryChartData} options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { position: 'bottom', labels: { color: '#9ca3af' } } },
            }} />
          </div>
        </motion.div>
      </div>

      {/* Best & Worst Days */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6 bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-green-400" />
            Best Day
          </h3>
          {stats.bestDay ? (
            <div>
              <p className="text-3xl font-bold text-white mb-2">
                {stats.bestDay.total_emission.toFixed(1)}<span className="text-lg text-gray-400 ml-1">kg</span>
              </p>
              <p className="text-gray-400">
                {new Date(stats.bestDay.calculation_date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-sm text-gray-400">Transport</p>
                  <p className="text-white font-medium">{((stats.bestDay.car_km || 0) * 0.21).toFixed(1)} kg</p>
                </div>
                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-sm text-gray-400">Energy</p>
                  <p className="text-white font-medium">{((stats.bestDay.ac_hours || 0) * 0.5).toFixed(1)} kg</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-400">No data available</p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card p-6 bg-gradient-to-br from-red-500/10 to-orange-500/10 border border-red-500/20"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-red-400" />
            Highest Emission Day
          </h3>
          {stats.worstDay ? (
            <div>
              <p className="text-3xl font-bold text-white mb-2">
                {stats.worstDay.total_emission.toFixed(1)}<span className="text-lg text-gray-400 ml-1">kg</span>
              </p>
              <p className="text-gray-400">
                {new Date(stats.worstDay.calculation_date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-sm text-gray-400">Transport</p>
                  <p className="text-white font-medium">{((stats.worstDay.car_km || 0) * 0.21).toFixed(1)} kg</p>
                </div>
                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-sm text-gray-400">Energy</p>
                  <p className="text-white font-medium">{((stats.worstDay.ac_hours || 0) * 0.5).toFixed(1)} kg</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-400">No data available</p>
          )}
        </motion.div>
      </div>

      {/* Environmental Impact */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="glass-card p-6"
      >
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <TreePine className="w-5 h-5 text-emerald-400" />
          Environmental Impact
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: 'Trees Needed to Offset', value: Math.ceil((stats.avgEmission * 365) / 21), unit: 'trees/year', icon: TreePine },
            { label: 'Car Trips Equivalent', value: Math.ceil(stats.totalTransport / 0.21), unit: 'trips', icon: Car },
            { label: 'Hours Avoiding AC', value: Math.ceil(stats.totalEnergy / 0.5), unit: 'hours', icon: Thermometer },
            { label: 'Plastic Items Avoided', value: stats.totalHabitsCompleted * 2, unit: 'items', icon: Trash2 },
          ].map((impact) => (
            <div
              key={impact.label}
              className="text-center p-4 rounded-xl bg-white/5 border border-white/10"
            >
              <impact.icon className="w-8 h-8 mx-auto mb-3 text-emerald-400" />
              <p className="text-2xl font-bold text-white">{impact.value}</p>
              <p className="text-sm text-gray-400">{impact.unit}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {calculations.length === 0 && (
        <div className="glass-card p-12 text-center">
          <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <p className="text-gray-400">No data available for this time period. Start tracking your carbon footprint to see analytics!</p>
        </div>
      )}
    </div>
  );
}
