import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  green_points: number;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
  badges: string[];
  created_at: string;
  updated_at: string;
};

export type CarbonCalculation = {
  id: string;
  user_id: string;
  calculation_date: string;
  car_km: number;
  bike_km: number;
  bus_km: number;
  train_km: number;
  flight_km: number;
  ac_hours: number;
  fan_hours: number;
  tv_hours: number;
  laptop_hours: number;
  food_type: string;
  plastic_items: number;
  recycling_sessions: number;
  total_emission: number;
  created_at: string;
};

export type DailyHabit = {
  id: string;
  user_id: string;
  habit_date: string;
  reusable_bottle: boolean;
  walked_instead_drive: boolean;
  lights_off: boolean;
  no_plastic_bags: boolean;
  public_transport: boolean;
  water_conserved: boolean;
  habits_completed: number;
  points_earned: number;
  created_at: string;
};

export type Challenge = {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  duration_days: number;
  difficulty: string;
  points_reward: number;
  target_metric: string | null;
  target_value: number | null;
  is_active: boolean;
  created_at: string;
};

export type UserChallenge = {
  id: string;
  user_id: string;
  challenge_id: string;
  started_at: string;
  completed_at: string | null;
  progress: number;
  status: string;
  challenge?: Challenge;
};

export type Team = {
  id: string;
  name: string;
  description: string | null;
  avatar_url: string | null;
  total_points: number;
  created_by: string;
  created_at: string;
};

export type Friendship = {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: string;
  created_at: string;
};

export type AIInsight = {
  id: string;
  user_id: string;
  insight_type: string;
  title: string;
  content: string;
  metric: string | null;
  current_value: number | null;
  suggested_value: number | null;
  potential_savings: number | null;
  is_read: boolean;
  created_at: string;
};

export type CarbonTwinPrediction = {
  id: string;
  user_id: string;
  prediction_date: string;
  current_annual_emission: number;
  projected_annual_emission: number;
  scenarios: string | null;
  monthly_projections: string | null;
  created_at: string;
};

export type SustainabilityWrapped = {
  id: string;
  user_id: string;
  year: number;
  total_emission_reduced: number;
  total_habits_completed: number;
  total_challenges_completed: number;
  longest_streak: number;
  trees_equivalent: number;
  monthly_breakdown: string | null;
  top_achievements: string[];
  created_at: string;
};

export type WeeklyLeaderboard = {
  id: string;
  user_id: string;
  week_start_date: string;
  total_points: number;
  total_emission_saved: number;
  rank: number | null;
  tier: string;
  updated_at: string;
  profile?: Profile;
};
