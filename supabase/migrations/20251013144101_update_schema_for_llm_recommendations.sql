/*
  # Update Wardrobe Schema for LLM-Powered Recommendations

  ## Overview
  Adds new fields to support weather-based recommendations, color normalization,
  and LLM-generated explanations.

  ## Changes to Existing Tables

  ### wardrobe_items
  - Add `occasions` (text[]) - Array of suitable occasions
  - Add `colors_csv` (text) - Comma-separated color values
  - Add `warmth` (integer) - Warmth rating 1-5
  - Add `waterproof` (boolean) - Whether item is waterproof
  - Add `notes` (text) - Additional item notes
  - Add `normalized_colors` (text[]) - LLM-normalized color families
  - Remove old single-value fields

  ### outfit_ideas
  - Add `target_occasion` (text) - Primary occasion for this outfit
  - Add `colors_csv` (text) - Comma-separated colors
  - Add `seasonality` (text) - Season preference
  - Add `notes` (text) - Additional outfit notes
  - Add `normalized_colors` (text[]) - LLM-normalized color families

  ### recommendations
  - Add `weather_data` (jsonb) - Store weather conditions used
  - Add `items` (uuid[]) - Array of wardrobe item IDs in recommendation
  - Add `colors_used` (text[]) - Final color families used
  - Add `score` (float) - Recommendation score 0-1
  - Add `explanation` (text) - LLM-generated explanation

  ## Notes
  - Using conditional column additions to avoid errors if columns exist
  - Preserving all existing data
  - New fields have sensible defaults where appropriate
*/

-- Update wardrobe_items table
DO $$
BEGIN
  -- Add occasions array
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'wardrobe_items' AND column_name = 'occasions'
  ) THEN
    ALTER TABLE wardrobe_items ADD COLUMN occasions text[] DEFAULT ARRAY['casual'];
  END IF;

  -- Add colors_csv
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'wardrobe_items' AND column_name = 'colors_csv'
  ) THEN
    ALTER TABLE wardrobe_items ADD COLUMN colors_csv text DEFAULT '';
  END IF;

  -- Add warmth rating
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'wardrobe_items' AND column_name = 'warmth'
  ) THEN
    ALTER TABLE wardrobe_items ADD COLUMN warmth integer DEFAULT 3 CHECK (warmth >= 1 AND warmth <= 5);
  END IF;

  -- Add waterproof flag
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'wardrobe_items' AND column_name = 'waterproof'
  ) THEN
    ALTER TABLE wardrobe_items ADD COLUMN waterproof boolean DEFAULT false;
  END IF;

  -- Add notes
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'wardrobe_items' AND column_name = 'notes'
  ) THEN
    ALTER TABLE wardrobe_items ADD COLUMN notes text DEFAULT '';
  END IF;

  -- Add normalized_colors
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'wardrobe_items' AND column_name = 'normalized_colors'
  ) THEN
    ALTER TABLE wardrobe_items ADD COLUMN normalized_colors text[] DEFAULT ARRAY[]::text[];
  END IF;
END $$;

-- Update outfit_ideas table
DO $$
BEGIN
  -- Add target_occasion
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'outfit_ideas' AND column_name = 'target_occasion'
  ) THEN
    ALTER TABLE outfit_ideas ADD COLUMN target_occasion text DEFAULT 'casual';
  END IF;

  -- Add colors_csv
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'outfit_ideas' AND column_name = 'colors_csv'
  ) THEN
    ALTER TABLE outfit_ideas ADD COLUMN colors_csv text DEFAULT '';
  END IF;

  -- Add seasonality
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'outfit_ideas' AND column_name = 'seasonality'
  ) THEN
    ALTER TABLE outfit_ideas ADD COLUMN seasonality text DEFAULT 'all-season';
  END IF;

  -- Add notes
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'outfit_ideas' AND column_name = 'notes'
  ) THEN
    ALTER TABLE outfit_ideas ADD COLUMN notes text DEFAULT '';
  END IF;

  -- Add normalized_colors
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'outfit_ideas' AND column_name = 'normalized_colors'
  ) THEN
    ALTER TABLE outfit_ideas ADD COLUMN normalized_colors text[] DEFAULT ARRAY[]::text[];
  END IF;
END $$;

-- Update recommendations table
DO $$
BEGIN
  -- Add weather_data
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'recommendations' AND column_name = 'weather_data'
  ) THEN
    ALTER TABLE recommendations ADD COLUMN weather_data jsonb DEFAULT '{}'::jsonb;
  END IF;

  -- Add items array
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'recommendations' AND column_name = 'items'
  ) THEN
    ALTER TABLE recommendations ADD COLUMN items uuid[] DEFAULT ARRAY[]::uuid[];
  END IF;

  -- Add colors_used
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'recommendations' AND column_name = 'colors_used'
  ) THEN
    ALTER TABLE recommendations ADD COLUMN colors_used text[] DEFAULT ARRAY[]::text[];
  END IF;

  -- Add score
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'recommendations' AND column_name = 'score'
  ) THEN
    ALTER TABLE recommendations ADD COLUMN score float DEFAULT 0.0 CHECK (score >= 0 AND score <= 1);
  END IF;

  -- Add explanation
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'recommendations' AND column_name = 'explanation'
  ) THEN
    ALTER TABLE recommendations ADD COLUMN explanation text DEFAULT '';
  END IF;
END $$;