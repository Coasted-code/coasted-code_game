
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('Missing Supabase credentials')
    process.exit(1)
}

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function checkInstructors() {
    console.log('Checking instructors table...')
    const { data, error } = await supabase
        .from('instructors')
        .select('id, email, status, name')

    if (error) {
        console.error('Error fetching instructors:', error)
    } else {
        console.log(`Found ${data.length} instructors:`)
        data.forEach(inst => {
            console.log(`- ${inst.email} (${inst.status}): ${inst.name}`)
        })
    }
}

checkInstructors()
