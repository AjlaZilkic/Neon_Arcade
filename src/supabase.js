import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://mqvhmuyzzhsuawtygyas.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1xdmhtdXl6emhzdWF3dHlneWFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM2NzAwMTgsImV4cCI6MjA4OTI0NjAxOH0.jcTEXMwJuQaE1CJXcy21kUOgEihfxmIXGC5zI8cBP1o'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)