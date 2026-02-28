
const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://aotcrxiqwdmndiarpjko.supabase.co'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvdGNyeGlxd2RtbmRpYXJwamtvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzEwNDM5OSwiZXhwIjoyMDcyNjgwMzk5fQ.joUIlVY0GkYGhc9ARL3cfAjQM0JKUlpQBBZ5C-7cRuM'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function inspectTable() {
    console.log('Inspecting "course_resources" table...')
    try {
        const { data, error } = await supabase.rpc('get_table_columns', { table_name: 'course_resources' })
        if (error) {
            // fallback: just try to insert a dummy and see error
            console.log('RPC failed, trying query inspection...')
            const { data: sample, error: sampleError } = await supabase.from('course_resources').select('*').limit(1)
            if (sample && sample.length > 0) {
                console.log('Sample row:', sample[0])
            } else {
                console.log('Table empty or not accessible.')
            }
        } else {
            console.log('Columns:', data)
        }
    } catch (err) {
        console.error('Inspection failed:', err)
    }
}

inspectTable()
