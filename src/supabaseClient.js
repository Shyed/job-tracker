// Import Supabase client creator
import { createClient } from '@supabase/supabase-js'

// Get environment variables (stored in .env file)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Create and export Supabase client for use in app
export const supabase = createClient(supabaseUrl, supabaseKey)
