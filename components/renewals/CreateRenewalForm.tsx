'use client';

import { useState, useEffect } from 'react';
import { CreditCard, Loader2, CheckCircle } from 'lucide-react';
import { RenewalPricing } from '@/lib/services/renewalService';

interface Student {
  id: string;
  name: string;
  email: string;
  age_band: string;
}

interface CreateRenewalFormProps {
  students: Student[];
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function CreateRenewalForm({ 
  students, 
  onSuccess,
  onCancel 
}: CreateRenewalFormProps) {
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [pricing, setPricing] = useState<RenewalPricing[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [parentEmail, setParentEmail] = useState('');

  useEffect(() => {
    loadPricing();
    // Get parent email from current user
    const loadUserEmail = async () => {
      try {
        const { supabase } = await import('@/lib/supabase');
        const { data: { user } } = await supabase.auth.getUser();
        if (user?.email) {
          setParentEmail(user.email);
        }
      } catch (error) {
        console.error('Error loading user email:', error);
      }
    };
    loadUserEmail();
  }, []);

  const loadPricing = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/renewals/pricing');
      const data = await response.json();
      if (data.success) {
        setPricing(data.pricing);
      }
    } catch (error) {
      console.error('Error loading pricing:', error);
      alert('Failed to load pricing information');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedStudentData = students.find(s => s.id === selectedStudent);
  const studentAgeGroup = selectedStudentData?.age_band as '6-9' | '10-13' | '14-17' | undefined;
  const selectedPricing = pricing.find(p => p.age_group === studentAgeGroup);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedStudent || !studentAgeGroup || !parentEmail) {
      alert('Please fill in all required fields');
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch('/api/renewals/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: selectedStudent,
          age_group: studentAgeGroup,
          parent_email: parentEmail,
          auto_renew: true,
        }),
      });

      const data = await response.json();
      if (data.success) {
        if (data.authorization_url) {
          // Redirect to Paystack authorization
          window.location.href = data.authorization_url;
        } else {
          alert('Subscription created successfully!');
          if (onSuccess) onSuccess();
        }
      } else {
        alert(data.error || 'Failed to create subscription');
      }
    } catch (error) {
      console.error('Error creating subscription:', error);
      alert('Failed to create subscription');
    } finally {
      setIsCreating(false);
    }
  };

  const formatAmount = (amount: number, currency: string = 'GHS') => {
    return `${currency} ${(amount / 100).toFixed(2)}`;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Student Selection */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Select Student
        </label>
        <select
          value={selectedStudent}
          onChange={(e) => setSelectedStudent(e.target.value)}
          className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        >
          <option value="">Choose a student...</option>
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.name} (Ages {student.age_band})
            </option>
          ))}
        </select>
      </div>

      {/* Pricing Display */}
      {selectedPricing && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Monthly Renewal Fee
            </h3>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {formatAmount(selectedPricing.monthly_amount, selectedPricing.currency)}
            </div>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            This subscription will automatically renew monthly. You can cancel anytime.
          </p>
        </div>
      )}

      {/* Parent Email */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Parent Email (for billing)
        </label>
        <input
          type="email"
          value={parentEmail}
          onChange={(e) => setParentEmail(e.target.value)}
          className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
          placeholder="your.email@example.com"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isCreating || !selectedStudent || !selectedPricing}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
        >
          {isCreating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Creating...
            </>
          ) : (
            <>
              <CreditCard className="w-5 h-5" />
              Start Subscription
            </>
          )}
        </button>
      </div>
    </form>
  );
}

