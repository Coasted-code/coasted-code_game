import { NextRequest, NextResponse } from 'next/server';
import { renewalService } from '@/lib/services/renewalService';
import { getCurrentUser } from '@/lib/supabase/client';

export const runtime = 'nodejs';

/**
 * GET /api/renewals/subscriptions
 * Get all subscriptions for the current parent's children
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

    const subscriptions = await renewalService.getParentSubscriptions(user.id);
    return NextResponse.json({ success: true, subscriptions });
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch subscriptions' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/renewals/subscriptions
 * Create a new renewal subscription
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { student_id, age_group, parent_email, auto_renew } = body;

    if (!student_id || !age_group || !parent_email) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verify the student belongs to this parent
    const { supabaseAdmin } = await import('@/lib/supabase');
    const { data: guidance, error: guidanceError } = await supabaseAdmin
      .from('guidance')
      .select('student_id')
      .eq('guardian_id', user.id)
      .eq('student_id', student_id)
      .single();

    if (guidanceError || !guidance) {
      return NextResponse.json(
        { success: false, error: 'Student not found or not linked to parent' },
        { status: 403 }
      );
    }

    const result = await renewalService.createRenewalSubscription({
      student_id,
      age_group,
      parent_email,
      auto_renew,
    });

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('Error creating subscription:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to create subscription' 
      },
      { status: 500 }
    );
  }
}

