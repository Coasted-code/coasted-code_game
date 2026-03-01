/**
 * Coasted Code Standardized Age Groups
 */
export enum AgeGroup {
    AGE_6_9 = 'AGE_6_9',
    AGE_10_13 = 'AGE_10_13',
    AGE_14_17 = 'AGE_14_17'
}

/**
 * Course Status
 */
export enum CourseStatus {
    DRAFT = 'DRAFT',
    PUBLISHED = 'PUBLISHED',
    ARCHIVED = 'ARCHIVED'
}

/**
 * Course Categories
 */
export enum CourseCategory {
    CODING = 'coding',
    ROBOTICS = 'robotics',
    AI = 'ai',
    GENERAL = 'general'
}

/**
 * Helper to get human readable labels for age groups
 */
export const AgeGroupLabels: Record<AgeGroup, string> = {
    [AgeGroup.AGE_6_9]: 'Ages 6 - 9 (Early Learner)',
    [AgeGroup.AGE_10_13]: 'Ages 10 - 13 (Intermediate)',
    [AgeGroup.AGE_14_17]: 'Ages 14 - 17 (Advanced)'
}

export interface Course {
    id: string
    title: string
    description: string
    instructor_id: string
    age_groups: AgeGroup[]
    category: CourseCategory
    difficulty_level: number
    status: CourseStatus
    learning_outcomes: string[]
    video_links: string[]
    duration_weeks: number
    max_students: number
    course_image?: string
    tags?: string[]
    created_at: string
    updated_at: string
}
