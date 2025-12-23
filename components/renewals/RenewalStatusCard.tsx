'use client';

import { useState } from 'react';
import { 
  Calendar, 
  CreditCard, 
  CheckCircle, 
  XCircle, 
  Clock,
  AlertCircle,
  Settings,
  Trash2
} from 'lucide-react';
import { StudentSubscription } from '@/lib/services/renewalService';

interface RenewalStatusCardProps {
  subscription: StudentSubscription;
  onUpdate?: () => void;
  onCancel?: () => void;
}

export default function RenewalStatusCard({ 
  subscription, 
  onUpdate,
  onCancel 
}: RenewalStatusCardProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const formatAmount = (amount: number, currency: string = 'GHS') => {
    return `${currency} ${(amount / 100).toFixed(2)}`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400';
      case 'non_renewing':
      case 'cancelled':
        return 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400';
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 dark:text-yellow-400';
      default:
        return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return <CheckCircle className="w-5 h-5" />;
      case 'non_renewing':
      case 'cancelled':
        return <XCircle className="w-5 h-5" />;
      case 'pending':
        return <Clock className="w-5 h-5" />;
      default:
        return <AlertCircle className="w-5 h-5" />;
    }
  };

  const handleToggleAutoRenew = async () => {
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/renewals/subscriptions/${subscription.subscription_code}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ auto_renew: !subscription.auto_renew }),
      });

      const data = await response.json();
      if (data.success && onUpdate) {
        onUpdate();
      } else {
        alert(data.error || 'Failed to update subscription');
      }
    } catch (error) {
      console.error('Error updating subscription:', error);
      alert('Failed to update subscription');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm(`Are you sure you want to cancel the subscription for ${subscription.student_name}?`)) {
      return;
    }

    setIsCancelling(true);
    try {
      const response = await fetch(`/api/renewals/subscriptions/${subscription.subscription_code}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      if (data.success && onCancel) {
        onCancel();
      } else {
        alert(data.error || 'Failed to cancel subscription');
      }
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      alert('Failed to cancel subscription');
    } finally {
      setIsCancelling(false);
    }
  };

  const isUpcoming = (() => {
    if (!subscription.next_billing_date) return false;
    const nextDate = new Date(subscription.next_billing_date);
    const now = new Date();
    const inSevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return nextDate > now && nextDate <= inSevenDays;
  })();

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border ${
      isUpcoming ? 'border-yellow-300 dark:border-yellow-700' : 'border-slate-200 dark:border-slate-700'
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
            {subscription.student_name}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {subscription.student_email}
          </p>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 ${getStatusColor(subscription.status)}`}>
          {getStatusIcon(subscription.status)}
          <span className="capitalize">{subscription.status.replace('_', ' ')}</span>
        </div>
      </div>

      {/* Details */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3">
          <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Age Group</p>
          <p className="font-semibold text-slate-900 dark:text-white">Ages {subscription.age_group}</p>
        </div>
        <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3">
          <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Monthly Amount</p>
          <p className="font-semibold text-slate-900 dark:text-white">
            {formatAmount(subscription.monthly_amount, subscription.currency)}
          </p>
        </div>
      </div>

      {/* Next Billing */}
      <div className={`flex items-center gap-2 p-3 rounded-lg mb-4 ${
        isUpcoming 
          ? 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800' 
          : 'bg-slate-50 dark:bg-slate-700/50'
      }`}>
        <Calendar className={`w-5 h-5 ${isUpcoming ? 'text-yellow-600 dark:text-yellow-400' : 'text-slate-600 dark:text-slate-400'}`} />
        <div className="flex-1">
          <p className="text-xs text-slate-600 dark:text-slate-400">Next Billing Date</p>
          <p className={`font-semibold ${isUpcoming ? 'text-yellow-700 dark:text-yellow-300' : 'text-slate-900 dark:text-white'}`}>
            {formatDate(subscription.next_billing_date)}
          </p>
        </div>
        {isUpcoming && (
          <span className="text-xs font-medium text-yellow-700 dark:text-yellow-300 bg-yellow-100 dark:bg-yellow-900/30 px-2 py-1 rounded">
            Due Soon
          </span>
        )}
      </div>

      {/* Auto-renew toggle */}
      {subscription.status === 'active' && (
        <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg mb-4">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-slate-600 dark:text-slate-400" />
            <span className="text-sm text-slate-700 dark:text-slate-300">Auto-renew</span>
          </div>
          <button
            onClick={handleToggleAutoRenew}
            disabled={isUpdating}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              subscription.auto_renew 
                ? 'bg-green-500' 
                : 'bg-slate-300 dark:bg-slate-600'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                subscription.auto_renew ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      )}

      {/* Actions */}
      {subscription.status === 'active' && (
        <div className="flex gap-2">
          <button
            onClick={handleCancel}
            disabled={isCancelling}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg font-medium hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            {isCancelling ? 'Cancelling...' : 'Cancel Subscription'}
          </button>
        </div>
      )}
    </div>
  );
}

