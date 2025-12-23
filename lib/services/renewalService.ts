import { supabaseAdmin } from '@/lib/supabase';
import { NextRequest } from 'next/server';

export interface RenewalPricing {
  id: string;
  age_group: '6-9' | '10-13' | '14-17';
  monthly_amount: number;
  currency: string;
  plan_code?: string;
  description?: string;
  is_active: boolean;
}

export interface StudentSubscription {
  id: string;
  subscription_code: string;
  student_id: string;
  student_name?: string;
  student_email?: string;
  age_group: '6-9' | '10-13' | '14-17';
  monthly_amount: number;
  currency: string;
  status: string;
  auto_renew: boolean;
  next_billing_date: string | null;
  last_payment_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface RenewalRequest {
  student_id: string;
  age_group: '6-9' | '10-13' | '14-17';
  parent_email: string;
  auto_renew?: boolean;
}

export class RenewalService {
  /**
   * Get pricing for all age groups
   */
  async getPricing(): Promise<RenewalPricing[]> {
    try {
      const { data, error } = await supabaseAdmin
        .from('renewal_pricing')
        .select('*')
        .eq('is_active', true)
        .order('age_group');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching renewal pricing:', error);
      throw new Error('Failed to fetch renewal pricing');
    }
  }

  /**
   * Get pricing for a specific age group
   */
  async getPricingByAgeGroup(ageGroup: '6-9' | '10-13' | '14-17'): Promise<RenewalPricing | null> {
    try {
      const { data, error } = await supabaseAdmin
        .from('renewal_pricing')
        .select('*')
        .eq('age_group', ageGroup)
        .eq('is_active', true)
        .single();

      if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows returned
      return data || null;
    } catch (error) {
      console.error('Error fetching pricing for age group:', error);
      throw new Error('Failed to fetch pricing');
    }
  }

  /**
   * Get all active subscriptions for a parent's children
   */
  async getParentSubscriptions(guardianId: string): Promise<StudentSubscription[]> {
    try {
      // First get all students linked to this guardian
      const { data: guidanceData, error: guidanceError } = await supabaseAdmin
        .from('guidance')
        .select(`
          student_id,
          users!guidance_student_id_fkey(
            id,
            display_name,
            email,
            age_band
          )
        `)
        .eq('guardian_id', guardianId);

      if (guidanceError) throw guidanceError;
      if (!guidanceData || guidanceData.length === 0) return [];

      const studentIds = guidanceData.map(g => g.student_id);

      // Get subscriptions for these students
      const { data: subscriptions, error: subError } = await supabaseAdmin
        .from('subscriptions')
        .select('*')
        .in('student_id', studentIds)
        .order('created_at', { ascending: false });

      if (subError) throw subError;

      // Enrich with student information
      const enrichedSubscriptions: StudentSubscription[] = (subscriptions || []).map(sub => {
        const guidance = guidanceData.find(g => g.student_id === sub.student_id);
        const student = guidance?.users as any;

        return {
          ...sub,
          student_name: student?.display_name || 'Unknown',
          student_email: student?.email || '',
          age_group: sub.age_group as '6-9' | '10-13' | '14-17',
        };
      });

      return enrichedSubscriptions;
    } catch (error) {
      console.error('Error fetching parent subscriptions:', error);
      throw new Error('Failed to fetch subscriptions');
    }
  }

  /**
   * Get subscription for a specific student
   */
  async getStudentSubscription(studentId: string): Promise<StudentSubscription | null> {
    try {
      const { data, error } = await supabaseAdmin
        .from('subscriptions')
        .select(`
          *,
          users!subscriptions_student_id_fkey(
            display_name,
            email
          )
        `)
        .eq('student_id', studentId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      if (!data) return null;

      const student = (data as any).users;

      return {
        ...data,
        student_name: student?.display_name || 'Unknown',
        student_email: student?.email || '',
        age_group: data.age_group as '6-9' | '10-13' | '14-17',
      };
    } catch (error) {
      console.error('Error fetching student subscription:', error);
      throw new Error('Failed to fetch subscription');
    }
  }

  /**
   * Create or update a renewal subscription
   */
  async createRenewalSubscription(request: RenewalRequest): Promise<{ subscription_code: string; authorization_url?: string }> {
    try {
      // Get pricing for age group
      const pricing = await this.getPricingByAgeGroup(request.age_group);
      if (!pricing) {
        throw new Error(`No pricing found for age group ${request.age_group}`);
      }

      // Check if subscription already exists
      const existing = await this.getStudentSubscription(request.student_id);

      // If exists and is active, return existing
      if (existing && existing.status === 'active') {
        return { subscription_code: existing.subscription_code };
      }

      // Create Paystack subscription plan if plan_code doesn't exist
      let planCode = pricing.plan_code;
      if (!planCode) {
        planCode = await this.createPaystackPlan(request.age_group, pricing.monthly_amount);
        
        // Update pricing with plan code
        await supabaseAdmin
          .from('renewal_pricing')
          .update({ plan_code: planCode })
          .eq('age_group', request.age_group);
      }

      // Create subscription via Paystack
      const secret = process.env.PAYSTACK_SECRET_KEY;
      if (!secret) {
        throw new Error('Paystack secret key not configured');
      }

      // First, ensure customer exists in Paystack
      const customerResponse = await fetch('https://api.paystack.co/customer', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${secret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: request.parent_email,
          first_name: 'Parent',
        }),
      });

      const customerData = await customerResponse.json();
      if (!customerData.status) {
        throw new Error(customerData.message || 'Failed to create customer');
      }

      // Create subscription
      const subscriptionResponse = await fetch('https://api.paystack.co/subscription', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${secret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer: request.parent_email,
          plan: planCode,
          authorization: null, // Will be set on first payment
        }),
      });

      const subscriptionData = await subscriptionResponse.json();
      if (!subscriptionData.status) {
        throw new Error(subscriptionData.message || 'Failed to create subscription');
      }

      const subscription = subscriptionData.data;

      // Save to database
      const { error: dbError } = await supabaseAdmin
        .from('subscriptions')
        .upsert({
          subscription_code: subscription.subscription_code,
          email: request.parent_email,
          plan_code: planCode,
          student_id: request.student_id,
          age_group: request.age_group,
          monthly_amount: pricing.monthly_amount,
          currency: pricing.currency,
          status: subscription.status || 'pending',
          auto_renew: request.auto_renew !== false,
          next_billing_date: subscription.next_payment_date ? new Date(subscription.next_payment_date).toISOString() : null,
          enrollment_ref: null,
        });

      if (dbError) throw dbError;

      return {
        subscription_code: subscription.subscription_code,
        authorization_url: subscription.authorization?.authorization_url,
      };
    } catch (error) {
      console.error('Error creating renewal subscription:', error);
      throw new Error(`Failed to create renewal subscription: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Create Paystack plan for age group
   */
  private async createPaystackPlan(ageGroup: '6-9' | '10-13' | '14-17', amountPesewas: number): Promise<string> {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) {
      throw new Error('Paystack secret key not configured');
    }

    const planName = `Coasted Code Monthly - Ages ${ageGroup}`;
    const planId = `coasted-monthly-${ageGroup.replace('-', '')}`;

    const response = await fetch('https://api.paystack.co/plan', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${secret}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: planName,
        interval: 'monthly',
        amount: Math.round(amountPesewas), // already in pesewas
        currency: 'GHS',
        plan_code: planId,
      }),
    });

    const data = await response.json();
    if (!data.status) {
      throw new Error(data.message || 'Failed to create Paystack plan');
    }

    return data.data.plan_code;
  }

  /**
   * Update subscription auto-renew setting
   */
  async updateAutoRenew(subscriptionCode: string, autoRenew: boolean): Promise<void> {
    try {
      const { error } = await supabaseAdmin
        .from('subscriptions')
        .update({ auto_renew: autoRenew })
        .eq('subscription_code', subscriptionCode);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating auto-renew:', error);
      throw new Error('Failed to update auto-renew setting');
    }
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(subscriptionCode: string): Promise<void> {
    try {
      const secret = process.env.PAYSTACK_SECRET_KEY;
      if (!secret) {
        throw new Error('Paystack secret key not configured');
      }

      // Disable subscription in Paystack
      const response = await fetch(`https://api.paystack.co/subscription/disable`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${secret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: subscriptionCode,
          token: '', // Not needed for disable
        }),
      });

      const data = await response.json();
      if (!data.status && data.message !== 'Subscription already disabled') {
        throw new Error(data.message || 'Failed to cancel subscription');
      }

      // Update in database
      const { error } = await supabaseAdmin
        .from('subscriptions')
        .update({ 
          status: 'non_renewing',
          auto_renew: false,
        })
        .eq('subscription_code', subscriptionCode);

      if (error) throw error;
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      throw new Error('Failed to cancel subscription');
    }
  }

  /**
   * Get upcoming renewals (next 7 days)
   */
  async getUpcomingRenewals(guardianId: string): Promise<StudentSubscription[]> {
    try {
      const subscriptions = await this.getParentSubscriptions(guardianId);
      const sevenDaysFromNow = new Date();
      sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

      return subscriptions.filter(sub => {
        if (!sub.next_billing_date) return false;
        const nextBilling = new Date(sub.next_billing_date);
        return nextBilling <= sevenDaysFromNow && sub.status === 'active';
      });
    } catch (error) {
      console.error('Error fetching upcoming renewals:', error);
      throw new Error('Failed to fetch upcoming renewals');
    }
  }
}

export const renewalService = new RenewalService();

