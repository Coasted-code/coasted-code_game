
const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://aotcrxiqwdmndiarpjko.supabase.co'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvdGNyeGlxd2RtbmRpYXJwamtvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzEwNDM5OSwiZXhwIjoyMDcyNjgwMzk5fQ.joUIlVY0GkYGhc9ARL3cfAjQM0JKUlpQBBZ5C-7cRuM'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function checkBuckets() {
    console.log('Checking Supabase connection...')
    try {
        const { data: buckets, error } = await supabase.storage.listBuckets()
        if (error) {
            console.error('Error listing buckets:', error)
            return
        }
        console.log('Available buckets:', buckets.map(b => b.name))

        const resourceBucket = buckets.find(b => b.name === 'instructor-resources')
        if (!resourceBucket) {
            console.log('Bucket "instructor-resources" does not exist. Attempting to create it...')
            const { data, error: createError } = await supabase.storage.createBucket('instructor-resources', {
                public: true,
                allowedMimeTypes: ['image/*', 'video/*', 'application/pdf'],
                fileSizeLimit: 52428800 // 50MB
            })
            if (createError) {
                console.error('Error creating bucket:', createError)
            } else {
                console.log('Bucket "instructor-resources" created successfully.')
            }
        } else {
            console.log('Bucket "instructor-resources" already exists. Is public:', resourceBucket.public)
            if (!resourceBucket.public) {
                console.log('Bucket is not public. This might cause issues with public URLs.')
            }
        }
    } catch (err) {
        console.error('Diagnostic failed:', err)
    }
}

checkBuckets()
