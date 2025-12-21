/*
  # Wardrobe Outfit Recommendation System Schema

  ## Overview
  This migration creates the database structure for a wardrobe management and outfit recommendation system.

  ## New Tables
  
  ### 1. `wardrobe_items`
  Stores individual clothing items with photos
  - `id` (uuid, primary key) - unique identifier for each item
  - `user_id` (uuid, foreign key) - links to auth.users
  - `name` (text) - name/description of the clothing item
  - `category` (text) - type of clothing (top, bottom, dress, outerwear, shoes, accessories)
  - `color` (text) - primary color of the item
  - `season` (text[]) - suitable seasons (spring, summer, fall, winter)
  - `formality` (text) - casual, business casual, formal, athletic
  - `image_url` (text) - url to the uploaded photo
  - `created_at` (timestamptz) - when the item was added

  ### 2. `outfit_ideas`
  Stores complete outfit combinations
  - `id` (uuid, primary key) - unique identifier for each outfit
  - `user_id` (uuid, foreign key) - links to auth.users
  - `name` (text) - name of the outfit
  - `wardrobe_item_ids` (uuid[]) - array of wardrobe item IDs that make up this outfit
  - `occasion` (text) - suitable occasion (work, casual, formal, date, athletic)
  - `image_url` (text, optional) - url to photo of complete outfit
  - `created_at` (timestamptz) - When the outfit was created

  ### 3. `recommendations`
  Stores recommendation history
  - `id` (uuid, primary key) - unique identifier
  - `user_id` (uuid, foreign key) - links to auth.users
  - `occasion` (text) - the occasion requested
  - `weather` (text) - weather conditions (hot, warm, cool, cold, rainy)
  - `recommended_outfit_id` (uuid, foreign key) - the outfit that was recommended
  - `created_at` (timestamptz) - when the recommendation was made

  ## Security
  - Enable RLS on all tables
  - Users can only access their own wardrobe items, outfits, and recommendations
  - Separate policies for SELECT, INSERT, UPDATE, DELETE operations
*/

-- Create wardrobe_items table
CREATE TABLE IF NOT EXISTS wardrobe_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('top', 'bottom', 'dress', 'outerwear', 'shoes', 'accessories')),
  color text NOT NULL,
  season text[] DEFAULT ARRAY['spring', 'summer', 'fall', 'winter'],
  formality text NOT NULL CHECK (formality IN ('casual', 'business casual', 'formal', 'athletic')),
  image_url text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create outfit_ideas table
CREATE TABLE IF NOT EXISTS outfit_ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  wardrobe_item_ids uuid[] NOT NULL DEFAULT ARRAY[]::uuid[],
  occasion text NOT NULL CHECK (occasion IN ('work', 'casual', 'formal', 'date', 'athletic')),
  image_url text,
  created_at timestamptz DEFAULT now()
);

-- Create recommendations table
CREATE TABLE IF NOT EXISTS recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  occasion text NOT NULL,
  weather text NOT NULL CHECK (weather IN ('hot', 'warm', 'cool', 'cold', 'rainy')),
  recommended_outfit_id uuid REFERENCES outfit_ideas(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE wardrobe_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE outfit_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for wardrobe_items
CREATE POLICY "Users can view own wardrobe items"
  ON wardrobe_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own wardrobe items"
  ON wardrobe_items FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own wardrobe items"
  ON wardrobe_items FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own wardrobe items"
  ON wardrobe_items FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for outfit_ideas
CREATE POLICY "Users can view own outfit ideas"
  ON outfit_ideas FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own outfit ideas"
  ON outfit_ideas FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own outfit ideas"
  ON outfit_ideas FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own outfit ideas"
  ON outfit_ideas FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for recommendations
CREATE POLICY "Users can view own recommendations"
  ON recommendations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own recommendations"
  ON recommendations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own recommendations"
  ON recommendations FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);