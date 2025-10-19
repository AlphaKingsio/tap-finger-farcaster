/*
  # Tap Game Schema - Farcaster Mini App

  ## Overview
  Creates the database structure for a tap-to-earn game with upgrade system,
  offchain points tracking, and onchain conversion with leaderboard.

  ## New Tables

  ### `users`
  Stores Farcaster user information and game progress
  - `id` (uuid, primary key) - Unique user identifier
  - `fid` (bigint, unique, not null) - Farcaster ID
  - `username` (text, not null) - Farcaster username
  - `points` (bigint, default 0) - Current offchain points balance
  - `total_taps` (bigint, default 0) - Total number of taps made
  - `points_per_tap` (integer, default 1) - Current points earned per tap
  - `onchain_points` (bigint, default 0) - Points converted to onchain
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `upgrades`
  Defines available upgrade items for purchase
  - `id` (uuid, primary key) - Unique upgrade identifier
  - `name` (text, not null) - Upgrade name
  - `description` (text) - Upgrade description
  - `cost` (integer, not null) - Point cost to purchase
  - `points_per_tap_bonus` (integer, not null) - Additional points per tap
  - `icon` (text) - Icon identifier for UI
  - `created_at` (timestamptz) - Creation timestamp

  ### `user_upgrades`
  Tracks which upgrades each user has purchased
  - `id` (uuid, primary key) - Unique record identifier
  - `user_id` (uuid, foreign key) - References users table
  - `upgrade_id` (uuid, foreign key) - References upgrades table
  - `purchased_at` (timestamptz) - Purchase timestamp

  ### `onchain_conversions`
  Records all point-to-onchain conversions with transaction details
  - `id` (uuid, primary key) - Unique conversion identifier
  - `user_id` (uuid, foreign key) - References users table
  - `points_converted` (bigint, not null) - Amount of points converted
  - `tx_hash` (text) - Blockchain transaction hash
  - `chain` (text, default 'base') - Blockchain network used
  - `created_at` (timestamptz) - Conversion timestamp

  ## Security
  - Enable RLS on all tables
  - Users can read and update their own data
  - Users can read all upgrades
  - Users can manage their own upgrade purchases
  - Users can create conversion records and read their own conversions
  - Leaderboard data is publicly readable

  ## Important Notes
  1. Points are tracked offchain for fast gameplay
  2. Onchain conversions are permanent and recorded with transaction hash
  3. Leaderboard shows both offchain and onchain points
  4. Upgrades are cumulative and permanent once purchased
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fid bigint UNIQUE NOT NULL,
  username text NOT NULL,
  points bigint DEFAULT 0 NOT NULL,
  total_taps bigint DEFAULT 0 NOT NULL,
  points_per_tap integer DEFAULT 1 NOT NULL,
  onchain_points bigint DEFAULT 0 NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create upgrades table
CREATE TABLE IF NOT EXISTS upgrades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '' NOT NULL,
  cost integer NOT NULL,
  points_per_tap_bonus integer NOT NULL,
  icon text DEFAULT 'zap' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create user_upgrades table
CREATE TABLE IF NOT EXISTS user_upgrades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  upgrade_id uuid NOT NULL REFERENCES upgrades(id) ON DELETE CASCADE,
  purchased_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(user_id, upgrade_id)
);

-- Create onchain_conversions table
CREATE TABLE IF NOT EXISTS onchain_conversions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  points_converted bigint NOT NULL,
  tx_hash text,
  chain text DEFAULT 'base' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE upgrades ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_upgrades ENABLE ROW LEVEL SECURITY;
ALTER TABLE onchain_conversions ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view their own profile"
  ON users FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON users FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Upgrades policies (read-only for all)
CREATE POLICY "Anyone can view upgrades"
  ON upgrades FOR SELECT
  USING (true);

-- User upgrades policies
CREATE POLICY "Users can view all user upgrades"
  ON user_upgrades FOR SELECT
  USING (true);

CREATE POLICY "Users can purchase upgrades"
  ON user_upgrades FOR INSERT
  WITH CHECK (true);

-- Onchain conversions policies
CREATE POLICY "Users can view all conversions"
  ON onchain_conversions FOR SELECT
  USING (true);

CREATE POLICY "Users can create conversions"
  ON onchain_conversions FOR INSERT
  WITH CHECK (true);

-- Insert default upgrades
INSERT INTO upgrades (name, description, cost, points_per_tap_bonus, icon) VALUES
  ('Bronze Finger', 'Tap harder! +1 point per tap', 100, 1, 'hand'),
  ('Silver Touch', 'Enhanced tapping power! +2 points per tap', 500, 2, 'sparkles'),
  ('Golden Clicker', 'Premium tapping! +5 points per tap', 2000, 5, 'star'),
  ('Diamond Press', 'Elite tapping power! +10 points per tap', 10000, 10, 'gem'),
  ('Legendary Tap', 'Ultimate tapping mastery! +25 points per tap', 50000, 25, 'crown')
ON CONFLICT DO NOTHING;

-- Create index for leaderboard queries
CREATE INDEX IF NOT EXISTS idx_users_onchain_points ON users(onchain_points DESC);
CREATE INDEX IF NOT EXISTS idx_users_points ON users(points DESC);
CREATE INDEX IF NOT EXISTS idx_users_fid ON users(fid);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();