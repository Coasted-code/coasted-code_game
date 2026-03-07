import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    console.log("Checking submissions...");
    let { data: subs, error: e2 } = await supabase.from('assignment_submissions').select('*').limit(3);
    console.log("Submissions (raw) Error:", e2);
    if (subs) console.log("Raw count:", subs.length, subs[0]);

    let { data: joinData, error: e3 } = await supabase.from('assignment_submissions').select('*, assignments(id, title)').limit(3);
    console.log("Join test Error:", e3);
    if (joinData) console.log("Join count:", joinData.length, joinData[0]);

    let { data: pSubs, error: pE } = await supabase.from('project_submissions').select('*').limit(3);
    console.log("Project Subs Error:", pE);
    if (pSubs) console.log("Project Subs count:", pSubs.length);

    let { data: pJoin, error: pJe } = await supabase.from('project_submissions').select('*, projects(id, title)').limit(3);
    console.log("Project Join Error:", pJe);
}

check();
