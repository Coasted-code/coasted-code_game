'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle, PartyPopper, Sparkles, Gift, Trophy, Loader2 } from 'lucide-react';
import Link from 'next/link';
import Confetti from 'react-confetti';

function RenewalSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [reference, setReference] = useState<string | null>(null);
  const [childName, setChildName] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [showConfetti, setShowConfetti] = useState(true);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [isVerifying, setIsVerifying] = useState(false);

  const verifyPayment = async (ref: string) => {
    setIsVerifying(true);
    try {
      const response = await fetch('/api/paystack/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference: ref })
      });

      const data = await response.json();
      if (data.success) {
        if (data.isRenewal && data.renewal) {
          setReference(data.renewal.reference);
          setChildName(data.renewal.childName || 'Your Child');
          setAmount(data.renewal.amount?.toString() || '');
        } else if (data.enrollment) {
          setReference(data.enrollment.reference);
          setChildName(data.enrollment.childName || 'Your Child');
          setAmount(data.enrollment.amount?.toString() || '');
        }
      }
    } catch (error) {
      console.error('Error verifying payment:', error);
    } finally {
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    // Get payment details from URL params
    const ref = searchParams.get('reference') || searchParams.get('trxref');
    const name = searchParams.get('childName') || 'Your Child';
    const amt = searchParams.get('amount') || '';

    // If we have a reference, verify the payment
    if (ref && !reference) {
      verifyPayment(ref);
    } else {
      setReference(ref);
      setChildName(name);
      setAmount(amt);
    }

    // Set window size for confetti
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight,
    });

    // Hide confetti after 5 seconds
    const timer = setTimeout(() => {
      setShowConfetti(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, [searchParams]);

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 dark:text-blue-400 mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">Verifying your payment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 relative overflow-hidden">
      {/* Confetti */}
      {showConfetti && windowSize.width > 0 && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={200}
          gravity={0.3}
        />
      )}

      {/* Floating Balloons */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Balloon 1 */}
        <div className="absolute top-20 left-10 animate-bounce" style={{ animationDuration: '3s', animationDelay: '0s' }}>
          <div className="w-16 h-20 bg-red-500 rounded-full relative shadow-lg" style={{ borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%' }}>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0.5 h-32 bg-gray-400"></div>
          </div>
        </div>
        {/* Balloon 2 */}
        <div className="absolute top-32 right-20 animate-bounce" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }}>
          <div className="w-14 h-18 bg-blue-500 rounded-full relative shadow-lg" style={{ borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%' }}>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0.5 h-28 bg-gray-400"></div>
          </div>
        </div>
        {/* Balloon 3 */}
        <div className="absolute top-16 left-1/3 animate-bounce" style={{ animationDuration: '3.5s', animationDelay: '1s' }}>
          <div className="w-12 h-16 bg-yellow-500 rounded-full relative shadow-lg" style={{ borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%' }}>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0.5 h-24 bg-gray-400"></div>
          </div>
        </div>
        {/* Balloon 4 */}
        <div className="absolute top-40 right-1/3 animate-bounce" style={{ animationDuration: '2.8s', animationDelay: '0.3s' }}>
          <div className="w-15 h-19 bg-green-500 rounded-full relative shadow-lg" style={{ borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%' }}>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0.5 h-30 bg-gray-400"></div>
          </div>
        </div>
        {/* Balloon 5 */}
        <div className="absolute top-24 left-2/3 animate-bounce" style={{ animationDuration: '3.2s', animationDelay: '0.7s' }}>
          <div className="w-13 h-17 bg-purple-500 rounded-full relative shadow-lg" style={{ borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%' }}>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0.5 h-26 bg-gray-400"></div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12 max-w-3xl relative z-10">
        {/* Success Icon */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full shadow-2xl mb-6 animate-pulse">
            <CheckCircle className="w-20 h-20 text-white" />
          </div>
          
          <div className="flex items-center justify-center gap-2 mb-4">
            <PartyPopper className="w-8 h-8 text-yellow-500 animate-bounce" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Congratulations!
            </h1>
            <Sparkles className="w-8 h-8 text-yellow-500 animate-bounce" style={{ animationDelay: '0.2s' }} />
          </div>
          
          <p className="text-2xl text-slate-700 dark:text-slate-300 mb-2">
            Payment Successful!
          </p>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Your child is welcome to the programming class. Enjoy the journey!
          </p>
        </div>

        {/* Success Card */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-2xl border-2 border-green-200 dark:border-green-800 mb-8">
          <div className="space-y-6">
            {/* Child Name */}
            <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                <Gift className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Child's Name</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white">{childName}</p>
              </div>
            </div>

            {/* Payment Amount */}
            {amount && (
              <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Amount Paid</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">GHS {amount}</p>
                </div>
              </div>
            )}

            {/* Reference Number */}
            {reference && (
              <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Payment Reference</p>
                <p className="text-lg font-mono text-slate-900 dark:text-white">{reference}</p>
              </div>
            )}

            {/* Success Message */}
            <div className="p-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl text-white text-center">
              <p className="text-lg font-semibold mb-2">
                🎉 Your subscription is now active! 🎉
              </p>
              <p className="text-blue-100">
                {childName} can continue learning with full access to all courses and features.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/guardian/renewals"
            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl text-center"
          >
            View All Renewals
          </Link>
          <Link
            href="/guardian"
            className="px-8 py-4 bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-xl font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-center"
          >
            Back to Dashboard
          </Link>
        </div>

        {/* Additional Info */}
        <div className="mt-8 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            A payment receipt has been sent to your email address.
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            Thank you for choosing Coasted Code! 🚀
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RenewalSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 dark:text-blue-400 mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    }>
      <RenewalSuccessContent />
    </Suspense>
  );
}

