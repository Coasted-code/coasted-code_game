import { NextRequest, NextResponse } from 'next/server';
import { renewalService } from '@/lib/services/renewalService';

export const runtime = 'nodejs';

/**
 * GET /api/renewals/pricing
 * Get all renewal pricing by age group
 */
export async function GET(req: NextRequest) {
  try {
    const pricing = await renewalService.getPricing();
    return NextResponse.json({ success: true, pricing });
  } catch (error) {
    console.error('Error fetching renewal pricing:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch pricing' },
      { status: 500 }
    );
  }
}

