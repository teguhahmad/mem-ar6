import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface AITool {
  id: string;
  title: string;
  description: string;
  video_url: string | null;
  tool_url: string;
  category: string;
  order_index: number;
  is_active: boolean;
  is_maintenance: boolean;
  created_at: string;
  updated_at: string;
}

export interface ToolLink {
  id: string;
  tool_id: string;
  url: string;
  label: string | null;
  order_index: number;
  created_at: string;
}

export interface ToolVideo {
  id: string;
  tool_id: string;
  video_url: string;
  title: string | null;
  order_index: number;
  created_at: string;
}
