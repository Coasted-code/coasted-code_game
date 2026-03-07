import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://aotcrxiqwdmndiarpjko.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvdGNyeGlxd2RtbmRpYXJwamtvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzEwNDM5OSwiZXhwIjoyMDcyNjgwMzk5fQ.joUIlVY0GkYGhc9ARL3cfAjQM0JKUlpQBBZ5C-7cRuM'

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function check() {
    console.log("Checking submissions...");
    let { data: subs, error: e2 } = await supabase.from('assignment_submissions').select('*').limit(3);
    console.log("Submissions (raw) Error:", e2);
    if (subs) console.log("Raw count:", subs.length, subs[0]);

    let { data: joinData, error: e3 } = await supabase.from('assignment_submissions').select('*, assignments(id, title)' /* '!inner' */).limit(3);
    console.log("Join test Error:", e3);
    if (joinData) console.log("Join count:", joinData.length, joinData[0]);

    let { data: pSubs, error: pE } = await supabase.from('project_submissions').select('*').limit(3);
    console.log("Project Subs Error:", pE);
    if (pSubs) console.log("Project Subs count:", pSubs.length);

    let { data: pJoin, error: pJe } = await supabase.from('project_submissions').select('*, projects(id, title)').limit(3);
    console.log("Project Join Error:", pJe);
}

check();
