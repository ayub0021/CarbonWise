import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import type { CarbonCalculation } from '../lib/supabase';
import {
  Car,
  Bike,
  Bus,
  Train,
  Plane,
  Thermometer,
  Wind,
  Tv,
  Laptop,
  Leaf,
  Utensils,
  Trash2,
  Recycle,
  Calculator,
  Save,
  RotateCcw,
  TrendingDown,
  AlertCircle
} from 'lucide-react';

const emissionFactors = {
  transportation: {
    car: 0.21,
    bike: 0,
    bus: 0.089,
    train: 0.041,
    flight: 0.255,
  },
  energy: {
    ac: 0.5,
    fan: 0.05,
    tv: 0.1,
    laptop: 0.03,
  },
  food: {
    vegetarian: 1.7,
    mixed: 2.5,
    'non-vegetarian': 3.3,
  },
  waste: {
    plasticItem: 0.1,
    recyclingBonus: -0.2,
  },
};

const initialState = {
  car_km: 0,
  bike_km: 0,
  bus_km: 0,
  train_km: 0,
  flight_km: 0,
  ac_hours: 0,
  fan_hours: 0,
  tv_hours: 0,
  laptop_hours: 0,
  food_type: 'mixed',
  plastic_items: 0,
  recycling_sessions: 0,
};

export function CarbonCalculator() {
  const { user } = useAuth();
  const [formData, setFormData] = useState(initialState);
  const [totalEmission, setTotalEmission] = useState(0);
  const [saved, setSaved] = useState(false);
  const [history, setHistory] = useState<CarbonCalculation[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    calculateTotal();
  }, [formData]);

  useEffect(() => {
    if (user) {
      fetchHistory();
    }
  }, [user]);

  const fetchHistory = async () => {
    const { data } = await supabase
      .from('carbon_calculations')
      .select('*')
      .eq('user_id', user?.id)
      .order('calculation_date', { ascending: false })
      .limit(10);
    setHistory(data || []);
  };

  const calculateTotal = () => {
    const transportEmission =
      formData.car_km * emissionFactors.transportation.car +
      formData.bike_km * emissionFactors.transportation.bike +
      formData.bus_km * emissionFactors.transportation.bus +
      formData.train_km * emissionFactors.transportation.train +
      formData.flight_km * emissionFactors.transportation.flight;

    const energyEmission =
      formData.ac_hours * emissionFactors.energy.ac +
      formData.fan_hours * emissionFactors.energy.fan +
      formData.tv_hours * emissionFactors.energy.tv +
      formData.laptop_hours * emissionFactors.energy.laptop;

    const dailyFoodEmission = emissionFactors.food[formData.food_type as keyof typeof emissionFactors.food] / 365;

    const wasteEmission =
      formData.plastic_items * emissionFactors.waste.plasticItem +
      formData.recycling_sessions * emissionFactors.waste.recyclingBonus;

    const total = transportEmission + energyEmission + dailyFoodEmission + wasteEmission;
    setTotalEmission(Math.round(total * 100) / 100);
  };

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);

    try {
      const today = new Date().toISOString().split('T')[0];

      const { error } = await supabase.from('carbon_calculations').upsert({
        user_id: user.id,
        calculation_date: today,
        ...formData,
        total_emission: totalEmission,
      }, {
        onConflict: 'user_id,calculation_date'
      });

      if (error) throw error;
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      fetchHistory();

      await supabase.from('profiles').update({
        green_points: (await supabase.from('profiles').select('green_points').eq('id', user.id).single()).data?.green_points || 0 + 5,
        last_activity_date: today
      }).eq('id', user.id);

    } catch (error) {
      console.error('Error saving calculation:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData(initialState);
  };

  const updateField = (field: string, value: number | string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const sections = [
    {
      title: 'Transportation',
      icon: Car,
      color: 'from-blue-500/20 to-cyan-500/20',
      fields: [
        { key: 'car_km', label: 'Car', icon: Car, unit: 'km', max: 500 },
        { key: 'bike_km', label: 'Bike', icon: Bike, unit: 'km', max: 100 },
        { key: 'bus_km', label: 'Bus', icon: Bus, unit: 'km', max: 200 },
        { key: 'train_km', label: 'Train', icon: Train, unit: 'km', max: 500 },
        { key: 'flight_km', label: 'Flight', icon: Plane, unit: 'km', max: 5000 },
      ],
    },
    {
      title: 'Home Energy',
      icon: Thermometer,
      color: 'from-yellow-500/20 to-orange-500/20',
      fields: [
        { key: 'ac_hours', label: 'Air Conditioner', icon: Thermometer, unit: 'hrs', max: 24 },
        { key: 'fan_hours', label: 'Fan', icon: Wind, unit: 'hrs', max: 24 },
        { key: 'tv_hours', label: 'TV', icon: Tv, unit: 'hrs', max: 24 },
        { key: 'laptop_hours', label: 'Laptop', icon: Laptop, unit: 'hrs', max: 24 },
      ],
    },
    {
      title: 'Food Habits',
      icon: Utensils,
      color: 'from-green-500/20 to-emerald-500/20',
      isFood: true,
    },
    {
      title: 'Waste Management',
      icon: Trash2,
      color: 'from-red-500/20 to-pink-500/20',
      fields: [
        { key: 'plastic_items', label: 'Plastic Items Used', icon: Trash2, unit: 'items', max: 50 },
        { key: 'recycling_sessions', label: 'Recycling Sessions', icon: Recycle, unit: 'sessions', max: 20 },
      ],
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-display font-bold text-white mb-2"
        >
          Carbon Calculator
        </motion.h1>
        <p className="text-gray-400">Track your daily carbon footprint across different activities.</p>
      </div>

      {/* Total Emission Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 bg-gradient-to-br from-emerald-500/10 to-teal-500/10"
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
              <Calculator className="w-8 h-8 text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-400 mb-1">Today's Carbon Footprint</p>
              <p className="text-5xl font-bold">
                <span className="gradient-text">{totalEmission}</span>
                <span className="text-lg text-gray-400 ml-2">kg CO₂</span>
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleReset} className="btn-secondary flex items-center gap-2">
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              onClick={handleSave}
              disabled={loading || saved}
              className="btn-primary flex items-center gap-2 disabled:opacity-50"
            >
              {saved ? (
                <>
                  <Leaf className="w-4 h-4" />
                  Saved!
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {loading ? 'Saving...' : 'Save Entry'}
                </>
              )}
            </button>
          </div>
        </div>

        {totalEmission > 10 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-yellow-400">
              Your carbon footprint today is higher than average. Consider reducing AC usage or using public transport to lower your impact.
            </p>
          </motion.div>
        )}
      </motion.div>

      {/* Input Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sections.map((section, sectionIndex) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: sectionIndex * 0.1 }}
            className={`glass-card p-6 bg-gradient-to-br ${section.color}`}
          >
            <div className="flex items-center gap-3 mb-6">
              <section.icon className="w-6 h-6 text-emerald-400" />
              <h2 className="text-xl font-semibold text-white">{section.title}</h2>
            </div>

            {section.isFood ? (
              <div className="space-y-3">
                {['vegetarian', 'mixed', 'non-vegetarian'].map((type) => (
                  <label
                    key={type}
                    className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all ${
                      formData.food_type === type
                        ? 'bg-emerald-500/20 border-emerald-500/30'
                        : 'bg-white/5 border-white/10'
                    } border`}
                  >
                    <input
                      type="radio"
                      name="food_type"
                      value={type}
                      checked={formData.food_type === type}
                      onChange={(e) => updateField('food_type', e.target.value)}
                      className="sr-only"
                    />
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      formData.food_type === type ? 'border-emerald-500' : 'border-gray-500'
                    }`}>
                      {formData.food_type === type && (
                        <div className="w-3 h-3 rounded-full bg-emerald-500" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-white capitalize">{type.replace('-', ' ')}</p>
                      <p className="text-sm text-gray-400">
                        {(emissionFactors.food[type as keyof typeof emissionFactors.food] * 100 / 100).toFixed(1)} tonnes/year
                      </p>
                    </div>
                    {type === 'vegetarian' && <Leaf className="w-5 h-5 text-green-400" />}
                  </label>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {section.fields?.map((field) => (
                  <div key={field.key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-gray-300">
                        <field.icon className="w-4 h-4" />
                        {field.label}
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={formData[field.key as keyof typeof formData] || 0}
                          onChange={(e) => updateField(field.key, parseFloat(e.target.value) || 0)}
                          min={0}
                          max={field.max}
                          className="w-20 bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-right text-white"
                        />
                        <span className="text-sm text-gray-500 w-12">{field.unit}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      value={formData[field.key as keyof typeof formData] || 0}
                      onChange={(e) => updateField(field.key, parseFloat(e.target.value))}
                      min={0}
                      max={field.max}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* History */}
      {history.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-emerald-400" />
            Recent Calculations
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Date</th>
                  <th className="text-right py-3 px-4 text-gray-400 font-medium">Transport</th>
                  <th className="text-right py-3 px-4 text-gray-400 font-medium">Energy</th>
                  <th className="text-right py-3 px-4 text-gray-400 font-medium">Total CO₂</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 7).map((calc) => (
                  <tr key={calc.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 px-4 text-gray-300">
                      {new Date(calc.calculation_date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-300">
                      {((calc.car_km || 0) * emissionFactors.transportation.car +
                        (calc.bus_km || 0) * emissionFactors.transportation.bus +
                        (calc.train_km || 0) * emissionFactors.transportation.train +
                        (calc.flight_km || 0) * emissionFactors.transportation.flight).toFixed(2)} kg
                    </td>
                    <td className="py-3 px-4 text-right text-gray-300">
                      {((calc.ac_hours || 0) * emissionFactors.energy.ac +
                        (calc.fan_hours || 0) * emissionFactors.energy.fan +
                        (calc.tv_hours || 0) * emissionFactors.energy.tv +
                        (calc.laptop_hours || 0) * emissionFactors.energy.laptop).toFixed(2)} kg
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="text-emerald-400 font-semibold">
                        {(calc.total_emission || 0).toFixed(2)} kg
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
