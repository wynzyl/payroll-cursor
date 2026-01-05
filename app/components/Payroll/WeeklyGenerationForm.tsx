'use client';

interface WeeklyGenerationFormProps {
  onSubmit: (formData: FormData) => void;
  onCancel: () => void;
}

export default function WeeklyGenerationForm({ onSubmit, onCancel }: WeeklyGenerationFormProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSubmit(formData);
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
        <label className="text-sm font-medium text-blue-500">Week Date</label>
        <input
          type="date"
          name="weekDate"
          required
          defaultValue={defaultDate}
          className="border border-blue-500 rounded px-3 py-2 text-blue-700 bg-white"
        />
        <p className="text-xs text-blue-700">
          Select the date for the weekly payroll period
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-blue-500">Default Daily Rate</label>
        <input
          type="number"
          name="defaultDailyRate"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="border border-blue-500 rounded px-3 py-2 text-blue-700 bg-white"
        />
        <p className="text-xs text-blue-700">
          Default daily rate for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-blue-500">Default Hours Worked</label>
        <input
          type="number"
          name="defaultHoursWorked"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="border border-blue-500 rounded px-3 py-2 text-blue-700 bg-white"
        />
        <p className="text-xs text-blue-700">
          Default hours worked for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-blue-500">Default Overtime Pay</label>
        <input
          type="number"
          name="defaultOvertimePay"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="border border-blue-500 rounded px-3 py-2 text-blue-700 bg-white"
        />
        <p className="text-xs text-blue-700">
          Default overtime pay for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-blue-500">Default Cash Advance</label>
        <input
          type="number"
          name="defaultCashAdvance"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="border border-blue-500 rounded px-3 py-2 text-blue-700 bg-white"
        />
        <p className="text-xs text-blue-700">
          Default cash advance for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-blue-500">Default SSS</label>
        <input
          type="number"
          name="defaultSss"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="border border-blue-500 rounded px-3 py-2 text-blue-700 bg-white"
        />
        <p className="text-xs text-blue-700">
          Default SSS for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-blue-500">Default PhilHealth</label>
        <input
          type="number"
          name="defaultPhilhealth"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="border border-blue-500 rounded px-3 py-2 text-blue-700 bg-white"
        />
        <p className="text-xs text-blue-700">
          Default PhilHealth for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-blue-500">Default Loan 1</label>
        <input
          type="number"
          name="defaultLoan1"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="border border-blue-500 rounded px-3 py-2 text-blue-700 bg-white"
        />
        <p className="text-xs text-blue-700">
          Default Loan 1 for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-blue-500">Default Loan 2</label>
        <input
          type="number"
          name="defaultLoan2"
          step="0.01"
          min="0"
          required
          defaultValue="0"
          className="border border-blue-500 rounded px-3 py-2 text-blue-700 bg-white"
        />
        <p className="text-xs text-blue-700">
          Default Loan 2 for employees with no previous payroll (otherwise uses their last payroll amount)
        </p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded p-3">
        <p className="text-sm text-blue-700">
          This will create a payroll record for <strong>all employees</strong> for the selected week.
          <br />
          <strong>Note:</strong> Each employee's payroll will use their most recent payroll data. 
          Default values above are only used for employees with no previous payroll records.
          <br />
          <strong>Important:</strong> Payrolls cannot be generated for a week that already has payroll records.
        </p>
      </div>

      <div className="flex gap-2 justify-end mt-4">
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Generate Payrolls
        </button>
      </div>
    </form>
  );
}

