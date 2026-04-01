export enum AgeGroup {
  AGE_6_9   = 'AGE_6_9',
  AGE_10_13 = 'AGE_10_13',
  AGE_14_17 = 'AGE_14_17'
}

export enum CourseStatus {
  DRAFT     = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED  = 'ARCHIVED'
}

export enum CourseCategory {
  CODING   = 'coding',
  ROBOTICS = 'robotics',
  AI       = 'ai',
  GENERAL  = 'general'
}

export const AgeGroupLabels: Record<AgeGroup, string> = {
  [AgeGroup.AGE_6_9]:   'Ages 6 - 9 (Early Learner)',
  [AgeGroup.AGE_10_13]: 'Ages 10 - 13 (Intermediate)',
  [AgeGroup.AGE_14_17]: 'Ages 14 - 17 (Advanced)'
}
