'use client';

import Link from 'next/link';
import { CreditCard, Sparkles } from 'lucide-react';

export default function RenewalsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-6 py-16 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/70 dark:bg-slate-800/70 rounded-full text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-700 shadow-sm">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-semibold">Coasted Code Renewals</span>
          </div>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mt-4 mb-3">
            Payment Renewals
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Pay your child&apos;s monthly subscription and keep learning on track.
          </p>
        </div>

        {/* Primary Action */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-xl border border-slate-200 dark:border-slate-700 text-center">
          <div className="flex flex-col items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-blue-600 dark:text-blue-300" />
            </div>
            <p className="text-slate-700 dark:text-slate-300 max-w-2xl">
              Choose your child&apos;s age range, enter their name and parent details, and complete payment securely via Paystack.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/guardian/renewals/pay"
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl inline-flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              Pay Monthly Renewal
            </Link>
            <Link
              href="/guardian"
              className="px-6 py-3 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-xl font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all inline-flex items-center justify-center"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

