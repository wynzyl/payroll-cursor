'use client';

import { useState } from 'react';

interface WeeklyGenerationFormProps {
  onSubmit: (formData: FormData) => Promise<void> | void;
  onCancel: () => void;
}

export default function WeeklyGenerationForm({ onSubmit, onCancel }: WeeklyGenerationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return; // Prevent multiple submissions
    
    setIsSubmitting(true);
    try {
      const formData = new FormData(e.currentTarget);
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Default to current week (Monday of current week)
  const today = new Date();
  const dayOfWeek = today.getDay();
  const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust to Monday
  const monday = new Date(today.setDate(diff));
  const defaultDate = monday.toISOString().split('T')[0];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-slate-300">Week Date</label>
        <input
          type="date"
          name="weekDate"
          required
          defaultValue={defaultDate}
          className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <p className="text-xs text-slate-400">
          Select the date for the weekly payroll period
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-slate-300">Default Daily Rate</label>
        <input
          type="number"
          name="defaultDailyRate"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <p className="text-xs text-slate-400">
          Default daily rate for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-slate-300">Default Days Worked</label>
        <input
          type="number"
          name="defaultDaysWorked"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <p className="text-xs text-slate-400">
          Default days worked for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-slate-300">Default Commission Pay</label>
        <input
          type="number"
          name="defaultCommissionPay"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <p className="text-xs text-slate-400">
          Default commission pay for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-slate-300">Default Overtime Pay</label>
        <input
          type="number"
          name="defaultOvertimePay"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <p className="text-xs text-slate-400">
          Default overtime pay for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-slate-300">Default Cash Advance</label>
        <input
          type="number"
          name="defaultCashAdvance"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <p className="text-xs text-slate-400">
          Default cash advance for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-slate-300">Default SSS</label>
        <input
          type="number"
          name="defaultSss"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <p className="text-xs text-slate-400">
          Default SSS for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-slate-300">Default PhilHealth</label>
        <input
          type="number"
          name="defaultPhilhealth"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <p className="text-xs text-slate-400">
          Default PhilHealth for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-slate-300">Default Loan 1</label>
        <input
          type="number"
          name="defaultLoan1"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <p className="text-xs text-slate-400">
          Default Loan 1 for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-slate-300">Default Loan 2</label>
        <input
          type="number"
          name="defaultLoan2"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <p className="text-xs text-slate-400">
          Default Loan 2 for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
        <p className="text-sm text-slate-300">
          This will create a payroll record for <strong className="text-violet-400">all employees</strong> for the selected week.
          <br />
          <strong className="text-violet-400">Note:</strong> Each employee's payroll will use their most recent payroll data. 
          Default values above are only used for employees with no previous payroll records.
          <br />
          <strong className="text-violet-400">Important:</strong> Payrolls cannot be generated for a week that already has payroll records.
        </p>
      </div>

      <div className="flex gap-2 justify-end mt-4">
        <button
          type="button"
          onClick={onCancel}
          className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors duration-200"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 ${
            isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {isSubmitting ? 'Generating...' : 'Generate Payrolls'}
        </button>
      </div>
    </form>
  );
}

