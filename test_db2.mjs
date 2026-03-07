import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://aotcrxiqwdmndiarpjko.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvdGNyeGlxd2RtbmRpYXJwamtvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzEwNDM5OSwiZXhwIjoyMDcyNjgwMzk5fQ.joUIlVY0GkYGhc9ARL3cfAjQM0JKUlpQBBZ5C-7cRuM'

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function check() {
    console.log("Checking submissions with all fields...");
    let { data: subs, error: e2 } = await supabase.from('assignment_submissions').select('*').limit(3);
    console.log("assignment_submissions:", subs);

    let { data: pSubs, error: pE } = await supabase.from('project_submissions').select('*').limit(3);
    console.log("project_submissions:", pSubs);
}

check();
