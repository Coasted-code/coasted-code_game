// Google Meet links configuration for different age groups
export const GOOGLE_MEET_LINKS = {
  '6-9': 'https://meet.google.com/wtb-chei-eji',
  '10-13': 'https://meet.google.com/ttf-qyqk-buw',
  '14-17': '' // Add link when available
} as const;

export type AgeGroup = keyof typeof GOOGLE_MEET_LINKS;

export function getMeetLinkForAgeGroup(ageBand: string | null | undefined): string | null {
  if (!ageBand) return null;
  
  // Normalize age band formats
  const normalizedAgeBand = ageBand.trim();
  
  if (normalizedAgeBand === '6-9' || normalizedAgeBand === '6 to 9') {
    return GOOGLE_MEET_LINKS['6-9'];
  }
  
  if (normalizedAgeBand === '10-13' || normalizedAgeBand === '10 to 13') {
    return GOOGLE_MEET_LINKS['10-13'];
  }
  
  if (normalizedAgeBand === '14-17' || normalizedAgeBand === '14 to 17') {
    return GOOGLE_MEET_LINKS['14-17'] || null;
  }
  
  return null;
}
