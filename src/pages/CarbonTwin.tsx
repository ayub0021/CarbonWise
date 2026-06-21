import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import type { CarbonCalculation, CarbonTwinPrediction } from '../lib/supabase';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';
import {
  Zap,
  TrendingUp,
  TrendingDown,
  Leaf,
  TreePine,
  Target,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Calendar,
  ArrowRight,
  BarChart3,
  Globe,
  Lightbulb,
  ChevronRight
} from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export function CarbonTwin() {
  const { user } = useAuth();
  const [calculations, setCalculations] = useState<CarbonCalculation[]>([]);
  const [prediction, setPrediction] = useState<CarbonTwinPrediction | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState(0);
  const chartRef = useRef<any>(null);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [calcRes, predRes] = await Promise.all([
        supabase.from('carbon_calculations').select('*').eq('user_id', user?.id).order('calculation_date', { ascending: true }).limit(60),
        supabase.from('carbon_twin_predictions').select('*').eq('user_id', user?.id).order('prediction_date', { ascending: false }).limit(1),
      ]);

      setCalculations(calcRes.data || []);
      setPrediction(predRes.data?.[0] || null);
    } finally {
      setLoading(false);
    }
  };

  const generatePrediction = async () => {
    if (calculations.length < 3) {
      alert('Need at least 3 days of carbon data to generate predictions.');
      return;
    }

    setGenerating(true);
    try {
      // Calculate current trajectory
      const recentEmissions = calculations.slice(-30);
      const avgDailyEmission = recentEmissions.reduce((sum, c) => sum + (c.total_emission || 0), 0) / recentEmissions.length;
      const currentAnnualEmission = avgDailyEmission * 365;

      // Generate projection (could be improved with ML)
      const trend = calculations.length >= 14
        ? (calculations.slice(-7).reduce((sum, c) => sum + (c.total_emission || 0), 0) / 7 -
           calculations.slice(-14, -7).reduce((sum, c) => sum + (c.total_emission || 0), 0) / 7) / 7
        : 0;

      const projectedAnnual = currentAnnualEmission + (trend * 365);

      // Generate scenarios
      const scenarios = [
        {
          name: 'Current Path',
          description: 'If you continue your current habits',
          annualEmission: projectedAnnual,
          change: 0,
          color: '#f59e0b',
        },
        {
          name: 'Moderate Improvement',
          description: 'Small changes: less AC, more public transport',
          annualEmission: projectedAnnual * 0.75,
          change: -25,
          color: '#10b981',
        },
        {
          name: 'Ambitious Target',
          description: 'Significant lifestyle changes',
          annualEmission: projectedAnnual * 0.5,
          change: -50,
          color: '#3b82f6',
        },
        {
          name: 'Eco Champion',
          description: 'Maximum sustainable effort',
          annualEmission: projectedAnnual * 0.35,
          change: -65,
          color: '#8b5cf6',
        },
      ];

      // Monthly projections
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const currentMonth = new Date().getMonth();
      const monthlyProjections = months.map((_, i) => {
        const monthIndex = (currentMonth + i) % 12;
        return {
          month: months[monthIndex],
          current: avgDailyEmission * 30 * (1 + (Math.random() * 0.2 - 0.1)),
          improved: avgDailyEmission * 30 * 0.75 * (1 + (Math.random() * 0.2 - 0.1)),
          ambitious: avgDailyEmission * 30 * 0.5 * (1 + (Math.random() * 0.2 - 0.1)),
        };
      });

      const predictionData = {
        user_id: user?.id,
        prediction_date: new Date().toISOString().split('T')[0],
        current_annual_emission: currentAnnualEmission,
        projected_annual_emission: projectedAnnual,
        scenarios: JSON.stringify(scenarios),
        monthly_projections: JSON.stringify(monthlyProjections),
      };

      const { error } = await supabase.from('carbon_twin_predictions').upsert(
        predictionData,
        { onConflict: 'user_id,prediction_date' }
      );

      if (!error && user) {
        setPrediction({
          id: 'temp',
          user_id: user.id,
          prediction_date: predictionData.prediction_date,
          current_annual_emission: predictionData.current_annual_emission,
          projected_annual_emission: predictionData.projected_annual_emission,
          scenarios: predictionData.scenarios,
          monthly_projections: predictionData.monthly_projections,
          created_at: new Date().toISOString(),
        });
      }
    } finally {
      setGenerating(false);
    }
  };

  const chartData = prediction?.monthly_projections ? {
    labels: JSON.parse(prediction.monthly_projections).map((p: any) => p.month),
    datasets: [
      {
        label: 'Current Path',
        data: JSON.parse(prediction.monthly_projections).map((p: any) => p.current),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Moderate',
        data: JSON.parse(prediction.monthly_projections).map((p: any) => p.improved),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Ambitious',
        data: JSON.parse(prediction.monthly_projections).map((p: any) => p.ambitious),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: { color: '#9ca3af' },
      },
      title: {
        display: false,
      },
    },
    scales: {
      x: {
        ticks: { color: '#9ca3af' },
        grid: { color: 'rgba(255,255,255,0.05)' },
      },
      y: {
        ticks: { color: '#9ca3af' },
        grid: { color: 'rgba(255,255,255,0.05)' },
        title: {
          display: true,
          text: 'kg CO₂',
          color: '#9ca3af',
        },
      },
    },
  };

  const scenarios = prediction?.scenarios ? JSON.parse(prediction.scenarios) : [];
  const selectedScenarioData = scenarios[selectedScenario];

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
            Carbon Twin
          </motion.h1>
          <p className="text-gray-400">See your future environmental impact and alternative paths.</p>
        </div>
        <button
          onClick={generatePrediction}
          disabled={generating || calculations.length < 3}
          className="btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
          {generating ? 'Generating...' : 'Generate Twin'}
        </button>
      </div>

      {calculations.length < 3 ? (
        <div className="glass-card p-12 text-center">
          <Globe className="w-16 h-16 mx-auto mb-4 text-gray-600" />
          <h3 className="text-xl font-semibold text-white mb-2">Not Enough Data</h3>
          <p className="text-gray-400 mb-6">
            You need at least 3 days of carbon tracking data to generate your Carbon Twin.
          </p>
          <Link to="/app/calculator" className="btn-primary inline-flex items-center gap-2">
            Start Tracking
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <>
          {/* Current Impact Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6 bg-gradient-to-br from-emerald-500/10 to-teal-500/10"
            >
              <div className="flex items-center justify-between mb-4">
                <Leaf className="w-8 h-8 text-emerald-400" />
                <span className="badge">Today</span>
              </div>
              <p className="text-3xl font-bold text-white mb-1">
                {prediction?.current_annual_emission ? (prediction.current_annual_emission / 365).toFixed(1) : '0'}
                <span className="text-lg text-gray-400 ml-1">kg</span>
              </p>
              <p className="text-sm text-gray-400">Daily CO₂ emission</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6 bg-gradient-to-br from-yellow-500/10 to-orange-500/10"
            >
              <div className="flex items-center justify-between mb-4">
                <Calendar className="w-8 h-8 text-yellow-400" />
                <span className="badge">Projected</span>
              </div>
              <p className="text-3xl font-bold text-white mb-1">
                {prediction?.projected_annual_emission?.toFixed(0) || '0'}
                <span className="text-lg text-gray-400 ml-1">kg</span>
              </p>
              <p className="text-sm text-gray-400">Annual CO₂ at current pace</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6 bg-gradient-to-br from-green-500/10 to-emerald-500/10"
            >
              <div className="flex items-center justify-between mb-4">
                <TreePine className="w-8 h-8 text-green-400" />
                <span className="badge">Equivalent</span>
              </div>
              <p className="text-3xl font-bold text-white mb-1">
                {prediction ? Math.ceil(prediction.projected_annual_emission / 21) : '0'}
                <span className="text-lg text-gray-400 ml-1">trees</span>
              </p>
              <p className="text-sm text-gray-400">Needed to offset annually</p>
            </motion.div>
          </div>

          {/* Scenario Comparison */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6"
          >
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-400" />
              Future Scenarios
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              {scenarios.map((scenario: any, index: number) => (
                <button
                  key={index}
                  onClick={() => setSelectedScenario(index)}
                  className={`p-4 rounded-xl text-left transition-all ${
                    selectedScenario === index
                      ? 'bg-emerald-500/20 border-emerald-500/30'
                      : 'bg-white/5 border-white/10 hover:bg-white/10'
                  } border`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: scenario.color }}
                    />
                    <span className="font-medium text-white">{scenario.name}</span>
                  </div>
                  <p className="text-2xl font-bold text-white mb-1">
                    {scenario.annualEmission.toFixed(0)}
                    <span className="text-sm text-gray-400 ml-1">kg/year</span>
                  </p>
                  <p className={`text-sm ${scenario.change < 0 ? 'text-emerald-400' : 'text-yellow-400'}`}>
                    {scenario.change < 0 ? `${scenario.change}% savings` : 'Baseline'}
                  </p>
                </button>
              ))}
            </div>

            {selectedScenarioData && (
              <div className="p-6 rounded-xl bg-gradient-to-r from-emerald-500/5 to-teal-500/5 border border-emerald-500/20">
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${selectedScenarioData.color}20` }}
                  >
                    {selectedScenario === 0 ? (
                      <TrendingUp className="w-6 h-6" style={{ color: selectedScenarioData.color }} />
                    ) : (
                      <TrendingDown className="w-6 h-6" style={{ color: selectedScenarioData.color }} />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white mb-1">
                      {selectedScenarioData.name}
                    </h3>
                    <p className="text-gray-400 mb-4">{selectedScenarioData.description}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-3 rounded-lg bg-white/5">
                        <p className="text-sm text-gray-400">Annual Emission</p>
                        <p className="text-lg font-semibold text-white">{selectedScenarioData.annualEmission.toFixed(0)} kg</p>
                      </div>
                      <div className="p-3 rounded-lg bg-white/5">
                        <p className="text-sm text-gray-400">Trees Equivalent</p>
                        <p className="text-lg font-semibold text-white">
                          {Math.ceil(selectedScenarioData.annualEmission / 21)}
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-white/5">
                        <p className="text-sm text-gray-400">vs Baseline</p>
                        <p className={`text-lg font-semibold ${selectedScenarioData.change < 0 ? 'text-emerald-400' : 'text-yellow-400'}`}>
                          {selectedScenarioData.change}%
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-white/5">
                        <p className="text-sm text-gray-400">Monthly Avg</p>
                        <p className="text-lg font-semibold text-white">
                          {(selectedScenarioData.annualEmission / 12).toFixed(0)} kg
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>

          {/* Monthly Projection Chart */}
          {chartData && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-emerald-400" />
                  12-Month Projection
                </h2>
              </div>
              <div className="h-[300px]">
                <Line ref={chartRef} data={chartData} options={chartOptions} />
              </div>
            </motion.div>
          )}

          {/* Action Items */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card p-6"
          >
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-400" />
              Suggested Actions
            </h2>

            <div className="space-y-4">
              {[
                {
                  title: 'Reduce AC Usage by 2 Hours Daily',
                  impact: 'Save 365 kg CO₂/year',
                  difficulty: 'Easy',
                  icon: Lightbulb,
                },
                {
                  title: 'Switch to Public Transport 3x/Week',
                  impact: 'Save 420 kg CO₂/year',
                  difficulty: 'Medium',
                  icon: TrendingDown,
                },
                {
                  title: 'Adopt Two Meat-Free Days/Week',
                  impact: 'Save 312 kg CO₂/year',
                  difficulty: 'Medium',
                  icon: Leaf,
                },
                {
                  title: 'Eliminate Single-Use Plastics',
                  impact: 'Save 52 kg CO₂/year',
                  difficulty: 'Easy',
                  icon: CheckCircle2,
                },
              ].map((action, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-500/30 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                      <action.icon className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">{action.title}</p>
                      <p className="text-sm text-emerald-400">{action.impact}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-sm px-3 py-1 rounded-full ${
                      action.difficulty === 'Easy'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {action.difficulty}
                    </span>
                    <ChevronRight className="w-5 h-5 text-gray-500" />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Warning if high emission */}
          {prediction && prediction.projected_annual_emission > 3000 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6 bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/20"
            >
              <div className="flex items-start gap-4">
                <AlertTriangle className="w-8 h-8 text-red-400" />
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">High Emission Alert</h3>
                  <p className="text-gray-300">
                    Your projected annual emissions are above average. Consider joining challenges and building
                    daily eco-habits to significantly reduce your environmental impact.
                  </p>
                  <div className="flex gap-3 mt-4">
                    <Link to="/app/challenges" className="btn-primary text-sm">
                      Join Challenges
                    </Link>
                    <Link to="/app/habits" className="btn-secondary text-sm">
                      Start Habits
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
