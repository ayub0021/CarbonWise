-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  green_points INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_activity_date DATE,
  badges TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Carbon calculations
CREATE TABLE carbon_calculations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  calculation_date DATE DEFAULT CURRENT_DATE NOT NULL,
  
  -- Transportation (km)
  car_km DECIMAL DEFAULT 0,
  bike_km DECIMAL DEFAULT 0,
  bus_km DECIMAL DEFAULT 0,
  train_km DECIMAL DEFAULT 0,
  flight_km DECIMAL DEFAULT 0,
  
  -- Energy (hours)
  ac_hours DECIMAL DEFAULT 0,
  fan_hours DECIMAL DEFAULT 0,
  tv_hours DECIMAL DEFAULT 0,
  laptop_hours DECIMAL DEFAULT 0,
  
  -- Food type
  food_type TEXT DEFAULT 'mixed', -- vegetarian, mixed, non-vegetarian
  
  -- Waste
  plastic_items INTEGER DEFAULT 0,
  recycling_sessions INTEGER DEFAULT 0,
  
  -- Total calculated emissions
  total_emission DECIMAL DEFAULT 0,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Daily habits
CREATE TABLE daily_habits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  habit_date DATE DEFAULT CURRENT_DATE NOT NULL,
  
  reusable_bottle BOOLEAN DEFAULT false,
  walked_instead_drive BOOLEAN DEFAULT false,
  lights_off BOOLEAN DEFAULT false,
  no_plastic_bags BOOLEAN DEFAULT false,
  public_transport BOOLEAN DEFAULT false,
  water_conserved BOOLEAN DEFAULT false,
  
  habits_completed INTEGER DEFAULT 0,
  points_earned INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(user_id, habit_date)
);

-- Streaks
CREATE TABLE streaks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  streak_type TEXT NOT NULL, -- daily_login, habits_completed, low_carbon_day
  current_count INTEGER DEFAULT 0,
  best_count INTEGER DEFAULT 0,
  last_updated DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Challenges
CREATE TABLE challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT 'leaf',
  duration_days INTEGER NOT NULL,
  difficulty TEXT DEFAULT 'medium', -- easy, medium, hard
  points_reward INTEGER DEFAULT 100,
  target_metric TEXT, -- plastic_reduction, transport_switch, etc.
  target_value DECIMAL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User challenges
CREATE TABLE user_challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  progress DECIMAL DEFAULT 0,
  status TEXT DEFAULT 'active', -- active, completed, abandoned
  UNIQUE(user_id, challenge_id)
);

-- Teams for Carbon Battle
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  avatar_url TEXT,
  total_points INTEGER DEFAULT 0,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Team members
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  role TEXT DEFAULT 'member', -- admin, member
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(team_id, user_id)
);

-- Friendships
CREATE TABLE friendships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  addressee_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, accepted, rejected
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(requester_id, addressee_id)
);

-- Weekly leaderboard
CREATE TABLE weekly_leaderboard (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  week_start_date DATE NOT NULL,
  total_points INTEGER DEFAULT 0,
  total_emission_saved DECIMAL DEFAULT 0,
  rank INTEGER,
  tier TEXT DEFAULT 'bronze', -- bronze, silver, gold, platinum
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, week_start_date)
);

-- AI Insights
CREATE TABLE ai_insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  insight_type TEXT NOT NULL, -- recommendation, prediction, achievement
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  metric TEXT,
  current_value DECIMAL,
  suggested_value DECIMAL,
  potential_savings DECIMAL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Carbon Twin predictions
CREATE TABLE carbon_twin_predictions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  prediction_date DATE DEFAULT CURRENT_DATE,
  
  -- Current trajectory
  current_annual_emission DECIMAL,
  projected_annual_emission DECIMAL,
  
  -- Alternative scenarios (JSON array stored as text)
  scenarios TEXT,
  
  -- Yearly projections
  monthly_projections TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sustainability Wrapped (annual report)
CREATE TABLE sustainability_wrapped (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  year INTEGER NOT NULL,
  
  total_emission_reduced DECIMAL DEFAULT 0,
  total_habits_completed INTEGER DEFAULT 0,
  total_challenges_completed INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  trees_equivalent DECIMAL DEFAULT 0,
  
  -- Monthly breakdown (JSON)
  monthly_breakdown TEXT,
  
  -- Top achievements
  top_achievements TEXT[],
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, year)
);

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE carbon_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_leaderboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE carbon_twin_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sustainability_wrapped ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- RLS Policies for carbon_calculations
CREATE POLICY "select_own_calculations" ON carbon_calculations FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_calculations" ON carbon_calculations FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_calculations" ON carbon_calculations FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_calculations" ON carbon_calculations FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- RLS Policies for daily_habits
CREATE POLICY "select_own_habits" ON daily_habits FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_habits" ON daily_habits FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_habits" ON daily_habits FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RLS Policies for streaks
CREATE POLICY "select_own_streaks" ON streaks FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_streaks" ON streaks FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_streaks" ON streaks FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RLS Policies for challenges (public read)
CREATE POLICY "select_challenges_public" ON challenges FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "insert_challenges_admin" ON challenges FOR INSERT
  TO authenticated WITH CHECK (true);

-- RLS Policies for user_challenges
CREATE POLICY "select_own_user_challenges" ON user_challenges FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_user_challenges" ON user_challenges FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_user_challenges" ON user_challenges FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RLS Policies for teams
CREATE POLICY "select_teams_public" ON teams FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "insert_teams_own" ON teams FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "update_teams_member" ON teams FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM team_members WHERE team_id = teams.id AND user_id = auth.uid() AND role = 'admin')
  );

-- RLS Policies for team_members
CREATE POLICY "select_team_members_public" ON team_members FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "insert_own_team_member" ON team_members FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "delete_own_team_member" ON team_members FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- RLS Policies for friendships
CREATE POLICY "select_own_friendships" ON friendships FOR SELECT
  TO authenticated USING (auth.uid() = requester_id OR auth.uid() = addressee_id);
CREATE POLICY "insert_own_friendships" ON friendships FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = requester_id);
CREATE POLICY "update_own_friendships" ON friendships FOR UPDATE
  TO authenticated USING (auth.uid() = addressee_id);

-- RLS Policies for weekly_leaderboard (public read)
CREATE POLICY "select_leaderboard_public" ON weekly_leaderboard FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "insert_own_leaderboard" ON weekly_leaderboard FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_leaderboard" ON weekly_leaderboard FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RLS Policies for ai_insights
CREATE POLICY "select_own_insights" ON ai_insights FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_insights" ON ai_insights FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_insights" ON ai_insights FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RLS Policies for carbon_twin_predictions
CREATE POLICY "select_own_predictions" ON carbon_twin_predictions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_predictions" ON carbon_twin_predictions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_predictions" ON carbon_twin_predictions FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RLS Policies for sustainability_wrapped
CREATE POLICY "select_own_wrapped" ON sustainability_wrapped FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_wrapped" ON sustainability_wrapped FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Insert default challenges
INSERT INTO challenges (name, description, icon, duration_days, difficulty, points_reward, target_metric, target_value) VALUES
('7 Day No Plastic', 'Avoid single-use plastics for a week', 'recycle', 7, 'medium', 150, 'plastic_reduction', 0),
('5 Day Public Transport', 'Use public transport instead of personal vehicle', 'bus', 5, 'easy', 100, 'transport_switch', 5),
('30 Day Green Living', 'Complete daily eco habits for a month', 'leaf', 30, 'hard', 500, 'habits_streak', 30),
('Energy Saver', 'Reduce AC usage by 50% this week', 'zap', 7, 'medium', 120, 'energy_reduction', 50),
('Water Warrior', 'Conserve water daily for 14 days', 'droplet', 14, 'medium', 180, 'water_conservation', 14),
('Zero Waste Week', 'Generate zero plastic waste for 7 days', 'package', 7, 'hard', 200, 'waste_reduction', 0);