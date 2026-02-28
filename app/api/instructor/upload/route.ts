import { NextRequest, NextResponse } from 'next/server'
import { verifyInstructorToken } from '@/lib/instructor-auth'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
    try {
        const instructor = await verifyInstructorToken(request)
        if (!instructor) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const formData = await request.formData()
        const file = formData.get('file') as File
        const folder = formData.get('folder') as string || 'general'

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 })
        }

        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)

        const fileName = `${instructor.instructorId}/${folder}/${Date.now()}-${file.name.replace(/\s+/g, '_')}`

        const { data, error } = await supabaseAdmin.storage
            .from('instructor-resources')
            .upload(fileName, buffer, {
                contentType: file.type,
                upsert: true
            })

        if (error) {
            console.error('Storage upload error:', error)
            return NextResponse.json({ error: 'Failed to upload file to storage', details: error.message }, { status: 500 })
        }

        const { data: { publicUrl } } = supabaseAdmin.storage
            .from('instructor-resources')
            .getPublicUrl(fileName)

        return NextResponse.json({
            success: true,
            url: publicUrl,
            fileName: file.name
        })

    } catch (error) {
        console.error('Upload error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
