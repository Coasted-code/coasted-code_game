import { NextRequest, NextResponse } from 'next/server';
import { renewalService } from '@/lib/services/renewalService';
import { getCurrentUser } from '@/lib/supabase/client';

export const runtime = 'nodejs';

/**
 * GET /api/renewals/upcoming
 * Get upcoming renewals (next 7 days) for parent's children
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const upcoming = await renewalService.getUpcomingRenewals(user.id);
    return NextResponse.json({ success: true, upcoming });
  } catch (error) {
    console.error('Error fetching upcoming renewals:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch upcoming renewals' },
      { status: 500 }
    );
  }
}

