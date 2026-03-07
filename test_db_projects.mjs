import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://aotcrxiqwdmndiarpjko.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvdGNyeGlxd2RtbmRpYXJwamtvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzEwNDM5OSwiZXhwIjoyMDcyNjgwMzk5fQ.joUIlVY0GkYGhc9ARL3cfAjQM0JKUlpQBBZ5C-7cRuM'

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

async function check() {
    console.log("Checking project submissions...");
    // First, get all projects created by this instructor
    let projectsQuery = supabaseAdmin
        .from('projects')
        .select('id')

    const { data: projects, error: projectsError } = await projectsQuery

    const projectIds = projects.map(p => p.id)

    // Fetch all submissions for these projects
    const { data: submissions, error: submissionsError } = await supabaseAdmin
        .from('project_submissions')
        .select(`
        *,
        projects(
          id,
          title,
          description,
          instructions,
          max_score,
          due_date
        )
      `)
        .in('project_id', projectIds)
        .order('submitted_at', { ascending: false })

    console.log("RAW SUBS", submissions);
    // Fetch student details
    const studentEmails = submissions?.map(s => s.student_email) || []
    let studentMap = new Map()

    if (studentEmails.length > 0) {
        const { data: students } = await supabaseAdmin
            .from('users')
            .select('email, display_name')
            .in('email', studentEmails)

        students?.forEach(student => {
            studentMap.set(student.email, student.display_name)
        })
    }

    console.log("STUDENT MAP", studentMap);

    // Format submissions with project details
    const formattedSubmissions = submissions?.map((submission) => {
        const project = Array.isArray(submission.projects)
            ? submission.projects[0]
            : submission.projects

        return {
            id: submission.id,
            project_id: submission.project_id,
            student_name: studentMap.get(submission.student_email) || 'Unknown Student',
            student_email: submission.student_email,
            repo_url: submission.submission_data?.repo_url || submission.submission_data?.text || '#',
            live_url: submission.submission_data?.live_url || null,
            submission_data: submission.submission_data,
            attachments: submission.attachments || [],
            submitted_at: submission.submitted_at,
            score: submission.score,
            feedback: submission.feedback,
            graded: submission.graded,
            graded_at: submission.graded_at,
            project: project ? {
                id: project.id,
                title: project.title,
                description: project.description,
                instructions: project.instructions,
                max_score: project.max_score,
                due_date: project.due_date
            } : null
        }
    }) || []

    console.log(formattedSubmissions);
}
check();
