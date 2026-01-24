import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://aotcrxiqwdmndiarpjko.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvdGNyeGlxd2RtbmRpYXJwamtvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcxMDQzOTksImV4cCI6MjA3MjY4MDM5OX0.z7HluNxY6ifwuoy3XrVhHdUljv7pAvXgYfe9i0FVdrY'

export const createClient = () => createBrowserClient(supabaseUrl, supabaseAnonKey)
