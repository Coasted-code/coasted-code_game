'use client';

import { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Plus, 
  RefreshCw, 
  AlertCircle,
  Calendar,
  TrendingUp,
  Users,
  Loader2
} from 'lucide-react';
import Link from 'next/link';
import RenewalStatusCard from '@/components/renewals/RenewalStatusCard';
import CreateRenewalForm from '@/components/renewals/CreateRenewalForm';
import { StudentSubscription } from '@/lib/services/renewalService';

interface Student {
  id: string;
  name: string;
  email: string;
  age_band: string;
}

export default function RenewalsPage() {
  const [subscriptions, setSubscriptions] = useState<StudentSubscription[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [upcoming, setUpcoming] = useState<StudentSubscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Load subscriptions
      const subResponse = await fetch('/api/renewals/subscriptions');
      const subData = await subResponse.json();
      if (subData.success) {
        setSubscriptions(subData.subscriptions);
      }

      // Load upcoming renewals
      const upcomingResponse = await fetch('/api/renewals/upcoming');
      const upcomingData = await upcomingResponse.json();
      if (upcomingData.success) {
        setUpcoming(upcomingData.upcoming);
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
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load renewal data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    loadData();
  };

  const handleSubscriptionUpdate = () => {
    loadData();
  };

  const activeSubscriptions = subscriptions.filter(s => s.status === 'active');
  const expiredSubscriptions = subscriptions.filter(s => s.status === 'non_renewing' || s.status === 'cancelled');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        <div className="container mx-auto px-6 py-12">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin text-blue-600 dark:text-blue-400 mx-auto mb-4" />
              <p className="text-slate-600 dark:text-slate-400">Loading renewals...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-6 py-12 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
                Payment Renewals
              </h1>
              <p className="text-lg text-slate-600 dark:text-slate-400">
                Manage monthly subscription renewals for your children
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleRefresh}
                className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
              <Link
                href="/guardian/renewals/pay"
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Pay Monthly Renewal
              </Link>
            </div>
          </div>

          {/* Back to Dashboard */}
          <Link
            href="/guardian"
            className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium inline-flex items-center gap-1"
          >
            ← Back to Dashboard
          </Link>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
            <p className="text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        {/* Create Form */}
        {showCreateForm && (
          <div className="mb-8 bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Create New Subscription
              </h2>
              <button
                onClick={() => setShowCreateForm(false)}
                className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                ✕
              </button>
            </div>
            <CreateRenewalForm
              students={students}
              onSuccess={() => {
                setShowCreateForm(false);
                loadData();
              }}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Active Subscriptions</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{activeSubscriptions.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Upcoming Renewals</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{upcoming.length}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Total Students</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{students.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Monthly Total</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">
                  GHS {activeSubscriptions.reduce((sum, s) => sum + (s.monthly_amount / 100), 0).toFixed(2)}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Renewals Alert */}
        {upcoming.length > 0 && (
          <div className="mb-8 p-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              <h2 className="text-xl font-bold text-yellow-900 dark:text-yellow-200">
                Upcoming Renewals (Next 7 Days)
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {upcoming.map((sub) => (
                <RenewalStatusCard
                  key={sub.id}
                  subscription={sub}
                  onUpdate={handleSubscriptionUpdate}
                />
              ))}
            </div>
          </div>
        )}

        {/* Active Subscriptions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
            Active Subscriptions
          </h2>
          {activeSubscriptions.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-700">
              <CreditCard className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                No active subscriptions yet.
              </p>
              <Link
                href="/guardian/renewals/pay"
                className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all"
              >
                Pay Monthly Renewal
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeSubscriptions.map((subscription) => (
                <RenewalStatusCard
                  key={subscription.id}
                  subscription={subscription}
                  onUpdate={handleSubscriptionUpdate}
                  onCancel={handleSubscriptionUpdate}
                />
              ))}
            </div>
          )}
        </div>

        {/* Expired/Cancelled Subscriptions */}
        {expiredSubscriptions.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
              Cancelled Subscriptions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {expiredSubscriptions.map((subscription) => (
                <RenewalStatusCard
                  key={subscription.id}
                  subscription={subscription}
                  onUpdate={handleSubscriptionUpdate}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

