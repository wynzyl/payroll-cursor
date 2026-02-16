'use client';

import { useState, useEffect } from 'react';
import { Payroll } from '@/lib/types';

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
}

interface PayrollFormProps {
  employees: Employee[];
  payroll?: Payroll;
  onSubmit: (formData: FormData) => Promise<void> | void;
  onCancel: () => void;
}

export default function PayrollForm({ employees, payroll, onSubmit, onCancel }: PayrollFormProps) {
  const [dailyRate, setDailyRate] = useState(payroll?.dailyRate?.toString() || '');
  const [daysWorked, setDaysWorked] = useState(payroll?.daysWorked?.toString() || '');
  const [basicPay, setBasicPay] = useState(payroll?.basicPay?.toString() || '');
  const [commissionPay, setCommissionPay] = useState(payroll?.commissionPay?.toString() || '');
  const [overtimePay, setOvertimePay] = useState(payroll?.overtimePay?.toString() || '');
  const [grossPay, setGrossPay] = useState(payroll?.grossPay?.toString() || '');
  const [cashAdvance, setCashAdvance] = useState(payroll?.cashAdvance?.toString() || '');
  const [sss, setSss] = useState(payroll?.sss?.toString() || '');
  const [philhealth, setPhilhealth] = useState(payroll?.philhealth?.toString() || '');
  const [loan1, setLoan1] = useState(payroll?.loan1?.toString() || '');
  const [loan2, setLoan2] = useState(payroll?.loan2?.toString() || '');
  const [deductions, setDeductions] = useState(payroll?.deductions?.toString() || '');
  const [netPay, setNetPay] = useState(payroll?.netPay?.toString() || '');
  const [manualNetPay, setManualNetPay] = useState(false);
  const [manualBasicPay, setManualBasicPay] = useState(false);
  const [manualGrossPay, setManualGrossPay] = useState(false);
  const [manualDeductions, setManualDeductions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update form fields when payroll prop changes (for editing different records)
  useEffect(() => {
    if (payroll) {
      setDailyRate(payroll.dailyRate?.toString() || '');
      setDaysWorked(payroll.daysWorked?.toString() || '');
      setBasicPay(payroll.basicPay?.toString() || '');
      setCommissionPay(payroll.commissionPay?.toString() || '');
      setOvertimePay(payroll.overtimePay?.toString() || '');
      setGrossPay(payroll.grossPay?.toString() || '');
      setCashAdvance(payroll.cashAdvance?.toString() || '');
      setSss(payroll.sss?.toString() || '');
      setPhilhealth(payroll.philhealth?.toString() || '');
      setLoan1(payroll.loan1?.toString() || '');
      setLoan2(payroll.loan2?.toString() || '');
      setDeductions(payroll.deductions?.toString() || '');
      setNetPay(payroll.netPay?.toString() || '');
      setManualNetPay(false);
      setManualBasicPay(false);
      setManualGrossPay(false);
      setManualDeductions(false);
    } else {
      // Reset form when creating new payroll
      setDailyRate('');
      setDaysWorked('');
      setBasicPay('');
      setCommissionPay('');
      setOvertimePay('');
      setGrossPay('');
      setCashAdvance('');
      setSss('');
      setPhilhealth('');
      setLoan1('');
      setLoan2('');
      setDeductions('');
      setNetPay('');
      setManualNetPay(false);
      setManualBasicPay(false);
      setManualGrossPay(false);
      setManualDeductions(false);
    }
  }, [payroll?.id]);

  // Calculate basicPay when dailyRate or daysWorked change (unless manually overridden)
  useEffect(() => {
    if (!manualBasicPay && dailyRate && daysWorked) {
      const calculated = parseFloat(dailyRate) * parseFloat(daysWorked);
      if (!isNaN(calculated)) {
        setBasicPay(calculated.toString());
      }
    }
  }, [dailyRate, daysWorked, manualBasicPay]);

  // Calculate grossPay when basicPay, commissionPay, or overtimePay change (unless manually overridden)
  useEffect(() => {
    if (!manualGrossPay && basicPay && (commissionPay !== '' || overtimePay !== '')) {
      const calculated = parseFloat(basicPay) + parseFloat(commissionPay || '0') + parseFloat(overtimePay || '0');
      if (!isNaN(calculated)) {
        setGrossPay(calculated.toString());
      }
    }
  }, [basicPay, commissionPay, overtimePay, manualGrossPay]);

  // Calculate deductions when individual deduction fields change (unless manually overridden)
  useEffect(() => {
    if (!manualDeductions) {
      const calculated = 
        parseFloat(cashAdvance || '0') +
        parseFloat(sss || '0') +
        parseFloat(philhealth || '0') +
        parseFloat(loan1 || '0') +
        parseFloat(loan2 || '0');
      if (!isNaN(calculated)) {
        setDeductions(calculated.toString());
      }
    }
  }, [cashAdvance, sss, philhealth, loan1, loan2, manualDeductions]);

  // Calculate netPay when grossPay or deductions change (unless manually overridden)
  useEffect(() => {
    if (!manualNetPay && grossPay && deductions) {
      const calculated = parseFloat(grossPay) - parseFloat(deductions);
      if (!isNaN(calculated)) {
        setNetPay(calculated.toString());
      }
    }
  }, [grossPay, deductions, manualNetPay]);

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

  const handleNetPayChange = (value: string) => {
    setNetPay(value);
    setManualNetPay(true);
  };

  // Get default date (today or payroll date)
  const defaultDate = payroll 
    ? new Date(payroll.date).toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 pb-4">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">Employee</label>
        <select
          name="employeeId"
          required
          key={payroll?.employeeId || 'new'}
          defaultValue={payroll?.employeeId || ''}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="" className="bg-card">Select Employee</option>
          {employees.map((employee) => (
            <option key={employee.id} value={employee.id} className="bg-card">
              {employee.firstName} {employee.lastName}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">Date</label>
        <input
          type="date"
          name="date"
          required
          defaultValue={defaultDate}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">Daily Rate</label>
        <input
          type="number"
          name="dailyRate"
          step="0.01"
          min="0"
          required
          value={dailyRate}
          
          onChange={(e) => {
            setDailyRate(e.target.value);
            setManualBasicPay(false);
          }}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">Days Worked</label>
        <input
          type="number"
          name="daysWorked"
          step="0.01"
          min="0"
          required
          value={daysWorked}
          onChange={(e) => {
            setDaysWorked(e.target.value);
            setManualBasicPay(false);
          }}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">
          Basic Pay {manualBasicPay && <span className="text-xs text-primary">(Manual)</span>}
        </label>
        <input
          type="number"
          name="basicPay"
          step="0.01"
          min="0"
          required
          value={basicPay}
          onChange={(e) => {
            setBasicPay(e.target.value);
            setManualBasicPay(true);
            setManualGrossPay(false);
          }}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
        {!manualBasicPay && (
          <p className="text-xs text-muted-foreground">
            Auto-calculated: Daily Rate × Days Worked
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">Commission Pay</label>
        <input
          type="number"
          name="commissionPay"
          step="0.01"
          min="0"
          required
          value={commissionPay}
          onChange={(e) => {
            setCommissionPay(e.target.value);
            setManualGrossPay(false);
          }}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">Overtime Pay</label>
        <input
          type="number"
          name="overtimePay"
          step="0.01"
          min="0"
          required
          value={overtimePay}
          onChange={(e) => {
            setOvertimePay(e.target.value);
            setManualGrossPay(false);
          }}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">
          Gross Pay {manualGrossPay && <span className="text-xs text-primary">(Manual)</span>}
        </label>
        <input
          type="number"
          name="grossPay"
          step="0.01"
          min="0"
          required
          value={grossPay}
          onChange={(e) => {
            setGrossPay(e.target.value);
            setManualGrossPay(true);
            setManualNetPay(false);
          }}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
        {!manualGrossPay && (
          <p className="text-xs text-muted-foreground">
            Auto-calculated: Basic Pay + Commission Pay + Overtime Pay
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">Cash Advance</label>
        <input
          type="number"
          name="cashAdvance"
          step="0.01"
          min="0"
          required
          value={cashAdvance}
          onChange={(e) => {
            setCashAdvance(e.target.value);
            setManualDeductions(false);
          }}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">SSS</label>
        <input
          type="number"
          name="sss"
          step="0.01"
          min="0"
          required
          value={sss}
          onChange={(e) => {
            setSss(e.target.value);
            setManualDeductions(false);
          }}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">PhilHealth</label>
        <input
          type="number"
          name="philhealth"
          step="0.01"
          min="0"
          required
          value={philhealth}
          onChange={(e) => {
            setPhilhealth(e.target.value);
            setManualDeductions(false);
          }}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">Loan 1</label>
        <input
          type="number"
          name="loan1"
          step="0.01"
          min="0"
          required
          value={loan1}
          onChange={(e) => {
            setLoan1(e.target.value);
            setManualDeductions(false);
          }}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">Loan 2</label>
        <input
          type="number"
          name="loan2"
          step="0.01"
          min="0"
          required
          value={loan2}
          onChange={(e) => {
            setLoan2(e.target.value);
            setManualDeductions(false);
          }}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">
          Deductions {manualDeductions && <span className="text-xs text-primary">(Manual)</span>}
        </label>
        <input
          type="number"
          name="deductions"
          step="0.01"
          min="0"
          required
          value={deductions}
          onChange={(e) => {
            setDeductions(e.target.value);
            setManualDeductions(true);
            setManualNetPay(false);
          }}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
        {!manualDeductions && (
          <p className="text-xs text-muted-foreground">
            Auto-calculated: Cash Advance + SSS + PhilHealth + Loan 1 + Loan 2
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">
          Net Pay {manualNetPay && <span className="text-xs text-primary">(Manual)</span>}
        </label>
        <input
          type="number"
          name="netPay"
          step="0.01"
          required
          value={netPay}
          onChange={(e) => handleNetPayChange(e.target.value)}
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
        {!manualNetPay && (
          <p className="text-xs text-muted-foreground">
            Auto-calculated: Gross Pay - Deductions
          </p>
        )}
      </div>

      <div className="flex gap-2 justify-end mt-4">
        <button
          type="button"
          onClick={onCancel}
          className="bg-muted hover:bg-accent text-foreground px-4 py-2 rounded-lg transition-colors duration-200"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`bg-primary hover:bg-primary/80 text-primary-foreground px-4 py-2 rounded-lg transition-colors duration-200 ${
            isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {isSubmitting ? (payroll ? 'Updating...' : 'Creating...') : (payroll ? 'Update' : 'Create')}
        </button>
      </div>
    </form>
  );
}

