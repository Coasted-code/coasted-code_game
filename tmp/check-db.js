
const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://aotcrxiqwdmndiarpjko.supabase.co'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvdGNyeGlxd2RtbmRpYXJwamtvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzEwNDM5OSwiZXhwIjoyMDcyNjgwMzk5fQ.joUIlVY0GkYGhc9ARL3cfAjQM0JKUlpQBBZ5C-7cRuM'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function checkTable() {
    console.log('Checking "course_resources" table...')
    try {
        const { data, error } = await supabase
            .from('course_resources')
            .select('count')
            .limit(1)

        if (error) {
            console.log('Error or table missing:', error.message)
            if (error.message.includes('relation "course_resources" does not exist')) {
                console.log('Table "course_resources" missing. Need to create it.')
            }
        } else {
            console.log('Table "course_resources" exists.')
        }
    } catch (err) {
        console.error('Check failed:', err)
    }
}

checkTable()
