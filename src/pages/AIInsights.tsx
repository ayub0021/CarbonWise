import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import type { CarbonCalculation, DailyHabit, AIInsight } from '../lib/supabase';
import {
  Lightbulb,
  Sparkles,
  TrendingDown,
  Leaf,
  Zap,
  Target,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  ChevronRight,
  Flame,
  Car,
  Thermometer,
  Utensils,
  Trash2,
  TreePine,
  Droplets
} from 'lucide-react';

export function AIInsights() {
  const { user } = useAuth();
  const [calculations, setCalculations] = useState<CarbonCalculation[]>([]);
  const [habits, setHabits] = useState<DailyHabit[]>([]);
  const [savedInsights, setSavedInsights] = useState<AIInsight[]>([]);
  const [generatedInsights, setGeneratedInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [calcRes, habitsRes, insightsRes] = await Promise.all([
        supabase.from('carbon_calculations').select('*').eq('user_id', user?.id).order('calculation_date', { ascending: false }).limit(30),
        supabase.from('daily_habits').select('*').eq('user_id', user?.id).order('habit_date', { ascending: false }).limit(30),
        supabase.from('ai_insights').select('*').eq('user_id', user?.id).order('created_at', { ascending: false }).limit(20),
      ]);

      setCalculations(calcRes.data || []);
      setHabits(habitsRes.data || []);
      setSavedInsights(insightsRes.data || []);

      if (calcRes.data && habitsRes.data) {
        generateLocalInsights(calcRes.data, habitsRes.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const generateLocalInsights = (calcs: CarbonCalculation[], dailyHabits: DailyHabit[]) => {
    const insights: AIInsight[] = [];

    // Calculate averages
    const avgAC = calcs.reduce((sum, c) => sum + (c.ac_hours || 0), 0) / Math.max(calcs.length, 1);
    const avgCar = calcs.reduce((sum, c) => sum + (c.car_km || 0), 0) / Math.max(calcs.length, 1);
    const avgPlastic = calcs.reduce((sum, c) => sum + (c.plastic_items || 0), 0) / Math.max(calcs.length, 1);

    // Total habits completed
    const totalHabits = dailyHabits.reduce((sum, h) => sum + (h.habits_completed || 0), 0);
    const avgHabitsPerDay = totalHabits / Math.max(dailyHabits.length, 1);

    // Transport insights
    if (avgCar > 20) {
      const potentialSaving = avgCar * 0.21 * 365 * 0.3;
      insights.push({
        id: 'transport-1',
        user_id: user?.id || '',
        insight_type: 'recommendation',
        title: 'Reduce Car Usage',
        content: `You travel an average of ${avgCar.toFixed(1)} km by car daily. Consider using public transport 3 days a week to significantly reduce your carbon footprint.`,
        metric: 'car_km',
        current_value: avgCar,
        suggested_value: avgCar * 0.7,
        potential_savings: potentialSaving,
        is_read: false,
        created_at: new Date().toISOString(),
      });
    }

    if (avgCar > 10 && dailyHabits.filter(h => h.walked_instead_drive).length < dailyHabits.length * 0.3) {
      insights.push({
        id: 'walk-1',
        user_id: user?.id || '',
        insight_type: 'recommendation',
        title: 'Walk More, Drive Less',
        content: 'Walking or cycling for short distances (under 2km) can save approximately 0.42 kg CO₂ per trip. Your habits data shows room for improvement here.',
        metric: 'walked_instead_drive',
        current_value: dailyHabits.filter(h => h.walked_instead_drive).length,
        suggested_value: Math.ceil(dailyHabits.length * 0.5),
        potential_savings: 0.42 * 10 * 52,
        is_read: false,
        created_at: new Date().toISOString(),
      });
    }

    // Energy insights
    if (avgAC > 4) {
      const reduction = avgAC * 0.3;
      const potentialSaving = reduction * 0.5 * 365;
      insights.push({
        id: 'ac-1',
        user_id: user?.id || '',
        insight_type: 'recommendation',
        title: 'Optimize AC Usage',
        content: `Your AC runs ${avgAC.toFixed(1)} hours daily. Reducing it by ${reduction.toFixed(1)} hours could save approximately ${potentialSaving.toFixed(0)} kg CO₂ annually — equivalent to planting 5 trees!`,
        metric: 'ac_hours',
        current_value: avgAC,
        suggested_value: avgAC - reduction,
        potential_savings: potentialSaving,
        is_read: false,
        created_at: new Date().toISOString(),
      });
    }

    if (avgAC > 6) {
      insights.push({
        id: 'temp-1',
        user_id: user?.id || '',
        insight_type: 'recommendation',
        title: 'Set AC to Optimal Temperature',
        content: 'Every degree above 24°C saves about 3-5% energy. Consider setting your AC to 26°C — you\'ll stay comfortable while significantly reducing emissions.',
        metric: 'ac_hours',
        current_value: avgAC,
        suggested_value: avgAC * 0.85,
        potential_savings: avgAC * 0.15 * 0.5 * 365,
        is_read: false,
        created_at: new Date().toISOString(),
      });
    }

    // Waste insights
    if (avgPlastic > 3) {
      const potentialSaving = avgPlastic * 0.1 * 365 * 0.5;
      insights.push({
        id: 'plastic-1',
        user_id: user?.id || '',
        insight_type: 'recommendation',
        title: 'Reduce Single-Use Plastic',
        content: `You use an average of ${avgPlastic.toFixed(1)} plastic items daily. Cutting this in half by switching to reusable alternatives would save ${potentialSaving.toFixed(0)} kg CO₂ per year.`,
        metric: 'plastic_items',
        current_value: avgPlastic,
        suggested_value: avgPlastic / 2,
        potential_savings: potentialSaving,
        is_read: false,
        created_at: new Date().toISOString(),
      });
    }

    // Positive insights
    if (avgHabitsPerDay >= 4) {
      insights.push({
        id: 'habits-1',
        user_id: user?.id || '',
        insight_type: 'achievement',
        title: 'Excellent Habit Consistency!',
        content: `You complete an average of ${avgHabitsPerDay.toFixed(1)} eco-habits per day. That's outstanding! Keep up the great work — you're making a real difference.`,
        metric: 'habits_completed',
        current_value: avgHabitsPerDay,
        suggested_value: 6,
        potential_savings: null,
        is_read: false,
        created_at: new Date().toISOString(),
      });
    }

    // Trend analysis
    if (calcs.length >= 7) {
      const recentAvg = calcs.slice(0, 7).reduce((sum, c) => sum + (c.total_emission || 0), 0) / 7;
      const olderAvg = calcs.slice(7, 14).reduce((sum, c) => sum + (c.total_emission || 0), 0) / 7;
      const changePercent = ((olderAvg - recentAvg) / olderAvg) * 100;

      if (changePercent > 5) {
        insights.push({
          id: 'trend-1',
          user_id: user?.id || '',
          insight_type: 'prediction',
          title: 'Great Progress!',
          content: `Your emissions dropped ${changePercent.toFixed(1)}% this week compared to last week. At this rate, you'll save ${(recentAvg * changePercent * 52 / 100).toFixed(0)} kg CO₂ annually!`,
          metric: 'total_emission',
          current_value: recentAvg,
          suggested_value: recentAvg * (1 - changePercent / 100),
          potential_savings: recentAvg * changePercent * 52 / 100,
          is_read: false,
          created_at: new Date().toISOString(),
        });
      } else if (changePercent < -5) {
        insights.push({
          id: 'trend-2',
          user_id: user?.id || '',
          insight_type: 'prediction',
          title: 'Emissions Alert',
          content: `Your emissions increased ${Math.abs(changePercent).toFixed(1)}% this week. Review your recent activities to identify areas for improvement.`,
          metric: 'total_emission',
          current_value: recentAvg,
          suggested_value: olderAvg,
          potential_savings: null,
          is_read: false,
          created_at: new Date().toISOString(),
        });
      }
    }

    // Food insights
    const foodCounts = calcs.reduce((acc, c) => {
      acc[c.food_type] = (acc[c.food_type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const mostCommonFood = Object.entries(foodCounts).sort((a, b) => b[1] - a[1])[0];
    if (mostCommonFood && mostCommonFood[0] === 'non-vegetarian') {
      insights.push({
        id: 'food-1',
        user_id: user?.id || '',
        insight_type: 'recommendation',
        title: 'Try Meat-Free Days',
        content: 'Non-vegetarian diets produce 2x more emissions than vegetarian ones. Even one meat-free day per week can reduce your annual food emissions by 15%.',
        metric: 'food_type',
        current_value: 3.3,
        suggested_value: 2.5,
        potential_savings: 0.8 * 365,
        is_read: false,
        created_at: new Date().toISOString(),
      });
    }

    setGeneratedInsights(insights);
  };

  const saveInsight = async (insight: AIInsight) => {
    const { error } = await supabase.from('ai_insights').insert({
      user_id: user?.id,
      insight_type: insight.insight_type,
      title: insight.title,
      content: insight.content,
      metric: insight.metric,
      current_value: insight.current_value,
      suggested_value: insight.suggested_value,
      potential_savings: insight.potential_savings,
    });

    if (!error) {
      fetchAllData();
    }
  };

  const markAsRead = async (id: string) => {
    await supabase.from('ai_insights').update({ is_read: true }).eq('id', id);
    fetchAllData();
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'recommendation':
        return Lightbulb;
      case 'prediction':
        return Zap;
      case 'achievement':
        return CheckCircle2;
      default:
        return Sparkles;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'recommendation':
        return 'from-yellow-500/20 to-orange-500/20 border-yellow-500/30';
      case 'prediction':
        return 'from-purple-500/20 to-pink-500/20 border-purple-500/30';
      case 'achievement':
        return 'from-green-500/20 to-emerald-500/20 border-green-500/30';
      default:
        return 'from-blue-500/20 to-cyan-500/20 border-blue-500/30';
    }
  };

  const allInsights = [...savedInsights, ...generatedInsights.filter(
    g => !savedInsights.some(s => s.title === g.title)
  )];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-display font-bold text-white mb-2"
          >
            AI Insights
          </motion.h1>
          <p className="text-gray-400">Personalized recommendations to reduce your carbon footprint.</p>
        </div>
        <button
          onClick={() => {
            setGenerating(true);
            setTimeout(() => {
              generateLocalInsights(calculations, habits);
              setGenerating(false);
            }, 1500);
          }}
          disabled={generating}
          className="btn-primary flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
          {generating ? 'Analyzing...' : 'Refresh Insights'}
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[60vh]">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full"
          />
        </div>
      ) : (
        <>
          {/* Stats Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center">
                  <Leaf className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Insights Generated</p>
                  <p className="text-2xl font-bold text-white">{allInsights.length}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
                  <TreePine className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Potential Savings</p>
                  <p className="text-2xl font-bold text-white">
                    {allInsights.reduce((sum, i) => sum + (i.potential_savings || 0), 0).toFixed(0)} kg
                  </p>
                </div>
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
                  <Lightbulb className="w-6 h-6 text-yellow-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Recommendations</p>
                  <p className="text-2xl font-bold text-white">
                    {allInsights.filter(i => i.insight_type === 'recommendation').length}
                  </p>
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
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Achievements</p>
                  <p className="text-2xl font-bold text-white">
                    {allInsights.filter(i => i.insight_type === 'achievement').length}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Insights List */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              Personalized for You
            </h2>

            {allInsights.length === 0 ? (
              <div className="glass-card p-12 text-center">
                <AlertCircle className="w-12 h-12 mx-auto mb-4 text-gray-600" />
                <p className="text-gray-400 mb-2">No insights yet</p>
                <p className="text-sm text-gray-500">
                  Start tracking your carbon footprint and habits to receive AI-powered insights.
                </p>
              </div>
            ) : (
              <AnimatePresence>
                {allInsights.map((insight, index) => {
                  const Icon = getInsightIcon(insight.insight_type);
                  const isSaved = savedInsights.some(s => s.id === insight.id);
                  const isRead = insight.is_read;

                  return (
                    <motion.div
                      key={insight.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                      className={`glass-card p-6 bg-gradient-to-r ${getInsightColor(insight.insight_type)} ${
                        isRead ? 'opacity-70' : ''
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getInsightColor(insight.insight_type)} flex items-center justify-center`}>
                          <Icon className="w-6 h-6 text-emerald-400" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-white">{insight.title}</h3>
                            <span className="badge capitalize">{insight.insight_type}</span>
                          </div>
                          <p className="text-gray-300 mb-4">{insight.content}</p>

                          {insight.potential_savings && (
                            <div className="flex items-center gap-2 text-emerald-400">
                              <TrendingDown className="w-4 h-4" />
                              <span className="text-sm font-medium">
                                Potential savings: {insight.potential_savings.toFixed(0)} kg CO₂/year
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          {!isSaved && (
                            <button
                              onClick={() => saveInsight(insight)}
                              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                              title="Save insight"
                            >
                              <CheckCircle2 className="w-5 h-5 text-gray-400 hover:text-emerald-400" />
                            </button>
                          )}
                          {isSaved && !isRead && (
                            <button
                              onClick={() => markAsRead(insight.id)}
                              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                              title="Mark as read"
                            >
                              <ChevronRight className="w-5 h-5 text-gray-400 hover:text-emerald-400" />
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>

          {/* Quick Tips */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-400" />
              Quick Eco Tips
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { icon: Car, tip: 'Carpool once a week', saving: '104 kg CO₂/year', color: 'text-blue-400' },
                { icon: Thermometer, tip: 'Set AC 2°C higher', saving: '182 kg CO₂/year', color: 'text-yellow-400' },
                { icon: Utensils, tip: 'One meat-free day/week', saving: '200 kg CO₂/year', color: 'text-green-400' },
                { icon: Trash2, tip: 'Use reusable bags', saving: '26 kg CO₂/year', color: 'text-pink-400' },
                { icon: Droplets, tip: '5-min shorter showers', saving: '150 kg CO₂/year', color: 'text-cyan-400' },
                { icon: Flame, tip: 'Switch to LED bulbs', saving: '75 kg CO₂/year', color: 'text-orange-400' },
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10"
                >
                  <item.icon className={`w-6 h-6 ${item.color}`} />
                  <div>
                    <p className="font-medium text-white">{item.tip}</p>
                    <p className="text-sm text-emerald-400">{item.saving}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
