'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CreditCard, Loader2, User, Calendar, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { RenewalPricing } from '@/lib/services/renewalService';

interface Student {
  id: string;
  name: string;
  email: string;
  age_band: string;
}

function RenewalPaymentPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [students, setStudents] = useState<Student[]>([]);
  const [pricing, setPricing] = useState<RenewalPricing[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [childName, setChildName] = useState('');
  const [ageGroup, setAgeGroup] = useState<'6-9' | '10-13' | '14-17' | ''>('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentName, setParentName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Load pricing
      const pricingResponse = await fetch('/api/renewals/pricing');
      const pricingData = await pricingResponse.json();
      if (pricingData.success) {
        setPricing(pricingData.pricing);
      }

      // Load students
      const studentsResponse = await fetch('/api/guidance/students');
      const studentsData = await studentsResponse.json();
      if (studentsData.success) {
        setStudents(studentsData.students.map((s: any) => ({
          id: s.id,
          name: s.name,
          email: s.email,
          age_band: s.age || '6-9',
        })));
      }

      // Get parent email from current user
      const { supabase } = await import('@/lib/supabase');
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) {
        setParentEmail(user.email);
      }
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedStudentData = students.find(s => s.id === selectedStudent);
  const selectedAgeGroup = (ageGroup || selectedStudentData?.age_band) as '6-9' | '10-13' | '14-17' | undefined;
  const selectedPricing = selectedAgeGroup ? pricing.find(p => p.age_group === selectedAgeGroup) : undefined;

  const formatAmount = (amount: number, currency: string = 'GHS') => {
    return `${currency} ${(amount / 100).toFixed(2)}`;
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedStudent || !childName || !parentEmail || !parentName || !selectedAgeGroup) {
      setError('Please fill in all required fields (student, child name, age range, parent details)');
      return;
    }

    if (!selectedPricing) {
      setError('Please select a valid student with age group');
      return;
    }

    setIsProcessing(true);

    try {
      // Initialize payment via Paystack
      const response = await fetch('/api/paystack/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: parentEmail,
          amount: selectedPricing.monthly_amount / 100, // Convert to GHS
          currency: 'GHS',
          metadata: {
            childName: childName,
            ageBand: selectedAgeGroup,
            parentName: parentName,
            studentId: selectedStudent,
            purpose: 'Monthly Renewal Payment',
            type: 'renewal',
            amountUnit: 'ghs'
          },
          callback_url: `${window.location.origin}/guardian/renewals/success?childName=${encodeURIComponent(childName)}&ageGroup=${encodeURIComponent(selectedAgeGroup)}&amount=${encodeURIComponent((selectedPricing.monthly_amount / 100).toFixed(2))}`
        }),
      });

      const data = await response.json();
      
      if (data.authorization_url) {
        // Redirect to Paystack payment page
        window.location.href = data.authorization_url;
      } else {
        setError(data.error || 'Failed to initialize payment');
        setIsProcessing(false);
      }
    } catch (err) {
      console.error('Error processing payment:', err);
      setError('Failed to process payment. Please try again.');
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 dark:text-blue-400 mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-6 py-12 max-w-2xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            Monthly Renewal Payment
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Pay your child's monthly subscription fee
          </p>
        </div>

        {/* Payment Form */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-xl border border-slate-200 dark:border-slate-700">
          <form onSubmit={handlePayment} className="space-y-6">
            {/* Student Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Select Your Child <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedStudent}
                onChange={(e) => {
                  setSelectedStudent(e.target.value);
                  const student = students.find(s => s.id === e.target.value);
                  if (student) {
                    setChildName(student.name);
                    setAgeGroup(student.age_band as '6-9' | '10-13' | '14-17');
                  }
                }}
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Choose a child...</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name} (Ages {student.age_band})
                  </option>
                ))}
              </select>
            </div>

            {/* Age Group Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Select Age Range <span className="text-red-500">*</span>
              </label>
              <select
                value={ageGroup}
                onChange={(e) => setAgeGroup(e.target.value as any)}
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Choose an age range...</option>
                <option value="6-9">Ages 6–9</option>
                <option value="10-13">Ages 10–13</option>
                <option value="14-17">Ages 14–17</option>
              </select>
            </div>

            {/* Child Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Child's Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                placeholder="Enter child's full name"
              />
            </div>

            {/* Age Group Display */}
            {selectedPricing && selectedAgeGroup && (
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Age Group</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    Ages {selectedAgeGroup}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Monthly Fee</span>
                  </div>
                  <span className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                    {formatAmount(selectedPricing.monthly_amount, selectedPricing.currency)}
                  </span>
                </div>
              </div>
            )}

            {/* Parent Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Parent/Guardian Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                placeholder="Enter your full name"
              />
            </div>

            {/* Parent Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Parent Email (for receipt) <span className="text-red-500">*</span>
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

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
              </div>
            )}

            {/* Payment Button */}
            <button
              type="submit"
              disabled={isProcessing || !selectedStudent || !selectedPricing}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl text-lg"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5" />
                  Pay {selectedPricing ? formatAmount(selectedPricing.monthly_amount) : ''} via Paystack
                </>
              )}
            </button>
          </form>

          {/* Back Link */}
          <div className="mt-6 text-center">
            <Link
              href="/guardian/renewals"
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
            >
              ← Back to Renewals
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RenewalPaymentPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 dark:text-blue-400 mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">Loading payment page...</p>
        </div>
      </div>
    }>
      <RenewalPaymentPageContent />
    </Suspense>
  );
}

