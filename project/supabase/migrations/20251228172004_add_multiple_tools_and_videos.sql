/*
  # Add Support for Multiple Tool Links and Videos
  
  1. New Tables
    - `tool_links` - Stores multiple tool access URLs for each AI tool
      - `id` (uuid, primary key)
      - `tool_id` (uuid, foreign key to ai_tools)
      - `url` (text) - The tool access URL
      - `label` (text, nullable) - Optional custom button label
      - `order_index` (integer) - Display order
      - `created_at` (timestamp)
    
    - `tool_videos` - Stores multiple video tutorials for each AI tool
      - `id` (uuid, primary key)
      - `tool_id` (uuid, foreign key to ai_tools)
      - `video_url` (text) - YouTube or video URL
      - `title` (text, nullable) - Optional video title
      - `order_index` (integer) - Display order
      - `created_at` (timestamp)
  
  2. Changes
    - Existing columns `tool_url` and `video_url` in `ai_tools` table remain for backward compatibility
    - New tables support multiple entries per tool
  
  3. Security
    - Enable RLS on both new tables
    - Add policies for public read access
    - Add policies for authenticated users (admin) to manage data
*/

-- Create tool_links table
CREATE TABLE IF NOT EXISTS tool_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tool_id uuid NOT NULL REFERENCES ai_tools(id) ON DELETE CASCADE,
  url text NOT NULL,
  label text,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create tool_videos table
CREATE TABLE IF NOT EXISTS tool_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tool_id uuid NOT NULL REFERENCES ai_tools(id) ON DELETE CASCADE,
  video_url text NOT NULL,
  title text,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE tool_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE tool_videos ENABLE ROW LEVEL SECURITY;

-- Policies for tool_links
CREATE POLICY "Anyone can view tool links"
  ON tool_links
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert tool links"
  ON tool_links
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update tool links"
  ON tool_links
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete tool links"
  ON tool_links
  FOR DELETE
  TO authenticated
  USING (true);

-- Policies for tool_videos
CREATE POLICY "Anyone can view tool videos"
  ON tool_videos
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert tool videos"
  ON tool_videos
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update tool videos"
  ON tool_videos
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete tool videos"
  ON tool_videos
  FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_tool_links_tool_id ON tool_links(tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_videos_tool_id ON tool_videos(tool_id);