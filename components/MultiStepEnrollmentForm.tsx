'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  GraduationCap,
  Shield,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Loader2,
  Lock
} from 'lucide-react';
import { initializePayment } from '@/app/enroll/actions';

interface FormData {
  parentName: string;
  parentEmail: string;
  phone: string;
  childName: string;
  ageBand: string;
}

const steps = [
  { id: 1, title: 'Parent Details', icon: User },
  { id: 2, title: 'Child Details', icon: GraduationCap },
  { id: 3, title: 'Payment', icon: CreditCard },
];

const ageBands = [
  { value: '6-9', label: 'Ages 6–9 · Spark Curiosity & Creativity' },
  { value: '10-13', label: 'Ages 10–13 · Build Skills & Confidence' },
  { value: '14-17', label: 'Ages 14–17 · Innovate & Launch' },
];

const getAmountByAgeBand = (ageBand: string): number => {
  switch (ageBand) {
    case '6-9': return 650;
    case '10-13': return 750;
    case '14-17': return 800;
    default: return 800;
  }
};

export default function MultiStepEnrollmentForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>({
    parentName: '',
    parentEmail: '',
    phone: '',
    childName: '',
    ageBand: '6-9'
  });

  const updateForm = (field: keyof FormData, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
      setError(null);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setError(null);
    }
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (!form.parentName || !form.parentEmail || !form.phone) {
          setError('Please fill in all parent information fields.');
          return false;
        }
        if (!form.parentEmail.includes('@')) {
          setError('Please enter a valid email address.');
          return false;
        }
        break;
      case 2:
        if (!form.childName || !form.ageBand) {
          setError('Please fill in all child information fields.');
          return false;
        }
        break;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      nextStep();
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('email', form.parentEmail);
      formData.append('phone', form.phone);
      formData.append('ageBand', form.ageBand);
      formData.append('parentName', form.parentName);
      formData.append('childName', form.childName);

      const result = await initializePayment(formData);

      if (result.success && result.url) {
        window.location.href = result.url;
      } else {
        setError(result.error ?? 'Failed to start payment.');
      }
    } catch {
      setError('Failed to start payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="mb-8 border-b border-slate-100 dark:border-slate-800 pb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                Parent Information
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                Let's start with your contact and billing details.
              </p>
            </div>

            <div className="space-y-5">
              <Input
                label="Parent Full Name"
                value={form.parentName}
                onChange={v => updateForm('parentName', v)}
                placeholder="John Doe"
                required
              />

              <Input
                label="Email Address"
                type="email"
                value={form.parentEmail}
                onChange={v => updateForm('parentEmail', v)}
                placeholder="john@example.com"
                required
              />

              <div>
                <Input
                  label="Mobile Money Number"
                  type="tel"
                  value={form.phone}
                  onChange={v => updateForm('phone', v)}
                  placeholder="024 XXX XXXX"
                  required
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium ml-1">
                  Enter your active Mobile Money number used for payment.
                </p>
              </div>
            </div>
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="mb-8 border-b border-slate-100 dark:border-slate-800 pb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                Child Information
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                Tell us about the student securely.
              </p>
            </div>

            <div className="space-y-5">
              <Input
                label="Child Full Name"
                value={form.childName}
                onChange={v => updateForm('childName', v)}
                placeholder="Jane Doe"
                required
              />

              <label className="grid gap-1.5 focus-within:text-blue-600 dark:focus-within:text-blue-400 transition-colors">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Age Group<span className="text-red-500">*</span></span>
                <select
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none transition-all focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-800/50 dark:text-white dark:border-slate-700 dark:focus:bg-slate-800 appearance-none cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                  style={{ backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1em' }}
                  value={form.ageBand}
                  onChange={(e) => updateForm('ageBand', e.target.value)}
                >
                  {ageBands.map((band) => (
                    <option key={band.value} value={band.value}>
                      {band.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </motion.div>
        );

      case 3:
        return (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="mb-6 border-b border-slate-100 dark:border-slate-800 pb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                Review & Payment
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                Confirm your details before making a secure payment.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
                Enrollment Summary
              </h3>

              <div className="grid gap-4 text-sm mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-slate-400">Parent:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{form.parentName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-slate-400">Child:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{form.childName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-slate-400">Age Group:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {ageBands.find(b => b.value === form.ageBand)?.label.split('·')[0].trim()}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-blue-200 dark:border-blue-900/50 bg-blue-50 dark:bg-blue-900/20 p-5 backdrop-blur-sm">
                <div className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1">Total Fee</div>
                <div className="text-3xl font-extrabold text-blue-900 dark:text-white">
                  ₵{getAmountByAgeBand(form.ageBand)}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-5 flex items-start gap-4 bg-white dark:bg-slate-900">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">Secure Transaction</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Your payment is encrypted and securely processed via Paystack. Supports Mobile Money and Cards.
                </p>
              </div>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-slate-200 dark:border-slate-800">
      {/* Progress Steps Header */}
      <div className="mb-10 relative">
        <div className="absolute top-1/2 left-0 w-full h-[2px] bg-slate-100 dark:bg-slate-800 -translate-y-1/2 z-0"></div>

        {/* Fill Line */}
        <div
          className="absolute top-1/2 left-0 h-[2px] bg-blue-600 dark:bg-blue-500 -translate-y-1/2 z-0 transition-all duration-500 ease-in-out"
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        ></div>

        <div className="relative z-10 flex justify-between">
          {steps.map((step) => {
            const Icon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;

            return (
              <div key={step.id} className="flex flex-col items-center group">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-sm ${isCompleted
                    ? 'bg-blue-600 text-white'
                    : isActive
                      ? 'bg-white dark:bg-slate-800 border-2 border-blue-600 text-blue-600 dark:text-blue-400'
                      : 'bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                  }`}>
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <Icon className={`w-5 h-5 ${isActive ? 'animate-pulse' : ''}`} />
                  )}
                </div>
                <span className={`text-xs sm:text-sm font-bold mt-4 tracking-wide transition-colors ${isActive || isCompleted ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'
                  }`}>
                  <span className="hidden sm:inline">{step.title}</span>
                  <span className="sm:hidden">Step {step.id}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-red-100 dark:bg-red-800 flex items-center justify-center shrink-0">
              <span className="text-red-600 dark:text-red-400 text-sm font-bold">!</span>
            </div>
            <p className="text-red-800 dark:text-red-200 text-sm font-medium">{error}</p>
          </div>
        </div>
      )}

      {/* Step Content */}
      <AnimatePresence mode="wait">
        {renderStep()}
      </AnimatePresence>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between mt-10 pt-6 border-t border-slate-100 dark:border-slate-800 gap-4">
        <button
          onClick={prevStep}
          className={`flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold transition-all ${currentStep === 1
              ? 'opacity-0 pointer-events-none'
              : 'text-slate-600 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {currentStep < steps.length ? (
          <button
            onClick={handleNext}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-8 py-3.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            Next Step
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-10 py-3.5 bg-gradient-to-r from-blue-600 to-blue-600 text-white font-bold rounded-xl hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:hover:translate-y-0 disabled:shadow-none"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                Confirm & Pay
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

function Input({
  label, value, onChange, type = 'text', required, placeholder
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  required?: boolean
  placeholder?: string
}) {
  return (
    <label className="grid gap-1.5 focus-within:text-blue-600 dark:focus-within:text-blue-400 transition-colors">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">{label}{required && <span className="text-red-500">*</span>}</span>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        type={type}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-xl border border-slate-200 px-4 py-3.5 bg-slate-50 text-slate-900 outline-none transition-all focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-800/50 dark:text-white dark:border-slate-700 dark:focus:bg-slate-800 placeholder-slate-400 font-medium"
      />
    </label>
  )
}
