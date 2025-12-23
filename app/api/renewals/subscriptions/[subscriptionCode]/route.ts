import { NextRequest, NextResponse } from 'next/server';
import { renewalService } from '@/lib/services/renewalService';
import { getCurrentUser } from '@/lib/supabase/client';

export const runtime = 'nodejs';

/**
 * PATCH /api/renewals/subscriptions/[subscriptionCode]
 * Update subscription settings (e.g., auto-renew)
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ subscriptionCode: string }> }
) {
  try {
    const { subscriptionCode } = await params
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { auto_renew } = body;

    if (typeof auto_renew !== 'boolean') {
      return NextResponse.json(
        { success: false, error: 'auto_renew must be a boolean' },
        { status: 400 }
      );
    }

    // Verify subscription belongs to parent
    const { supabaseAdmin } = await import('@/lib/supabase');
    const { data: subscription, error: subError } = await supabaseAdmin
      .from('subscriptions')
      .select('student_id')
      .eq('subscription_code', subscriptionCode)
      .single();

    if (subError || !subscription) {
      return NextResponse.json(
        { success: false, error: 'Subscription not found' },
        { status: 404 }
      );
    }

    // Verify parent owns this student
    const { data: guidance } = await supabaseAdmin
      .from('guidance')
      .select('guardian_id')
      .eq('student_id', subscription.student_id)
      .eq('guardian_id', user.id)
      .single();

    if (!guidance) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await renewalService.updateAutoRenew(subscriptionCode, auto_renew);

    return NextResponse.json({ success: true, message: 'Subscription updated' });
  } catch (error) {
    console.error('Error updating subscription:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to update subscription' 
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/renewals/subscriptions/[subscriptionCode]
 * Cancel a subscription
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ subscriptionCode: string }> }
) {
  try {
    const { subscriptionCode } = await params
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Verify subscription belongs to parent
    const { supabaseAdmin } = await import('@/lib/supabase');
    const { data: subscription, error: subError } = await supabaseAdmin
      .from('subscriptions')
      .select('student_id')
      .eq('subscription_code', subscriptionCode)
      .single();

    if (subError || !subscription) {
      return NextResponse.json(
        { success: false, error: 'Subscription not found' },
        { status: 404 }
      );
    }

    // Verify parent owns this student
    const { data: guidance } = await supabaseAdmin
      .from('guidance')
      .select('guardian_id')
      .eq('student_id', subscription.student_id)
      .eq('guardian_id', user.id)
      .single();

    if (!guidance) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await renewalService.cancelSubscription(subscriptionCode);

    return NextResponse.json({ success: true, message: 'Subscription cancelled' });
  } catch (error) {
    console.error('Error cancelling subscription:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to cancel subscription' 
      },
      { status: 500 }
    );
  }
}

