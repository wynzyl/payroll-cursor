'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { payrollApi } from '@/lib/api-client';
import { Payroll } from '@/lib/types';
import PayrollForm from './PayrollForm';
import WeeklyGenerationForm from './WeeklyGenerationForm';

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
}

interface PayrollClientProps {
  initialPayrolls: Payroll[];
  employees: { id: string; firstName: string; lastName: string }[];
}

// Helper function to normalize date to Monday of the week
function getWeekStartDate(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

// Helper function to format date as YYYY-MM-DD in local time (not UTC)
function formatDateLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Get current week start date (Monday) as YYYY-MM-DD string
function getCurrentWeekStart(): string {
  const today = new Date();
  const weekStart = getWeekStartDate(today);
  return formatDateLocal(weekStart);
}

// Helper function to format currency with commas (accounting format: "-" for zero)
function formatCurrency(value: number | null | undefined): string {
  const numValue = value ?? 0;
  if (Math.abs(numValue) < 0.01) {
    return '-';
  }
  return numValue.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Helper function to format numbers with decimals (accounting format: "-" for zero)
function formatNumber(value: number | null | undefined, decimals: number = 2): string {
  const numValue = value ?? 0;
  if (Math.abs(numValue) < 0.01) {
    return '-';
  }
  return numValue.toFixed(decimals);
}

export default function PayrollClient({ initialPayrolls, employees }: PayrollClientProps) {
  const [payrolls, setPayrolls] = useState(initialPayrolls);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showWeeklyForm, setShowWeeklyForm] = useState(false);
  const [editingPayroll, setEditingPayroll] = useState<Payroll | null>(null);
  
  // Loading states for better UX
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState<Set<string>>(new Set());
  const [isGeneratingWeekly, setIsGeneratingWeekly] = useState(false);
  
  // Update payrolls when initialPayrolls prop changes (after refresh)
  useEffect(() => {
    setPayrolls(initialPayrolls);
  }, [initialPayrolls]);
  
  // Store the selected week before refresh to preserve it after update
  const [preservedWeek, setPreservedWeek] = useState<string | null>(null);
  // Track if user has manually selected a week (to prevent auto-reset to current week)
  const [isManualSelection, setIsManualSelection] = useState(false);
  // Track if we've initialized the week selection (to set default only once)
  const hasInitialized = useRef(false);
  // Use refs to track current values without triggering effects
  const selectedWeekDateRef = useRef<string>(getCurrentWeekStart());
  const isManualSelectionRef = useRef<boolean>(false);

  // Get unique weeks from payrolls for the week picker
  const availableWeeks = useMemo(() => {
    const weekSet = new Set<string>();
    payrolls.forEach(payroll => {
      const weekStart = getWeekStartDate(new Date(payroll.date));
      weekSet.add(formatDateLocal(weekStart));
    });
    return Array.from(weekSet).sort().reverse(); // Most recent first
  }, [payrolls]);

  // Determine default week: current week if it has payrolls, otherwise most recent week
  const getDefaultWeekDate = () => {
    const currentWeek = getCurrentWeekStart();
    if (availableWeeks.length > 0) {
      if (availableWeeks.includes(currentWeek)) {
        return currentWeek;
      }
      // Return most recent week that has payrolls
      return availableWeeks[0];
    }
    // Return current week if no payrolls exist yet
    return currentWeek;
  };

  const [selectedWeekDate, setSelectedWeekDate] = useState<string>(() => {
    // Initialize with current week, will be updated by useEffect when availableWeeks is ready
    const initial = getCurrentWeekStart();
    selectedWeekDateRef.current = initial;
    return initial;
  });

  // Update refs when state changes
  useEffect(() => {
    selectedWeekDateRef.current = selectedWeekDate;
  }, [selectedWeekDate]);

  useEffect(() => {
    isManualSelectionRef.current = isManualSelection;
  }, [isManualSelection]);

  // Initialize selected week on first load only
  useEffect(() => {
    if (availableWeeks.length === 0 || hasInitialized.current) return;
    
    // Set initial default week
    const defaultWeek = getDefaultWeekDate();
    if (availableWeeks.includes(defaultWeek)) {
      setSelectedWeekDate(defaultWeek);
    }
    hasInitialized.current = true;
  }, [availableWeeks]);

  // Update selected week when available weeks change (e.g., after generating new payrolls)
  // Only update if current selection is invalid or we're preserving a week after update
  useEffect(() => {
    if (availableWeeks.length === 0) return;
    
    // If we preserved a week (after update), try to keep it if it still exists
    if (preservedWeek && availableWeeks.includes(preservedWeek)) {
      setSelectedWeekDate(preservedWeek);
      setIsManualSelection(false); // Reset flag after restoring preserved week
      setPreservedWeek(null); // Clear preserved week after using it
      return;
    }
    
    // Only update if current selection is invalid (not in availableWeeks)
    // Don't auto-reset if user has manually selected a week
    const currentSelection = selectedWeekDateRef.current;
    const isManual = isManualSelectionRef.current;
    
    if (!availableWeeks.includes(currentSelection) && !isManual) {
      // Select most recent week if current selection is invalid
      setSelectedWeekDate(availableWeeks[0]);
      setIsManualSelection(false); // Reset flag since we auto-selected
    }
  }, [availableWeeks, preservedWeek]);

  // Filter payrolls by selected week and employee, then sort by last name
  const filteredPayrolls = useMemo(() => {
    // Parse selectedWeekDate as local date (YYYY-MM-DD format)
    const [year, month, day] = selectedWeekDate.split('-').map(Number);
    const selectedWeekStart = new Date(year, month - 1, day);
    selectedWeekStart.setHours(0, 0, 0, 0);
    const selectedWeekStartNormalized = getWeekStartDate(selectedWeekStart);
    const selectedWeekKey = formatDateLocal(selectedWeekStartNormalized);
    
    let filtered = payrolls.filter(payroll => {
      const payrollWeekStart = getWeekStartDate(new Date(payroll.date));
      const payrollWeekKey = formatDateLocal(payrollWeekStart);
      return payrollWeekKey === selectedWeekKey;
    });

    if (selectedEmployeeId !== 'all') {
      filtered = filtered.filter(p => p.employeeId === selectedEmployeeId);
    }

    // Sort by last name, then first name
    filtered.sort((a, b) => {
      const lastNameCompare = (a.employee?.lastName || '').localeCompare(b.employee?.lastName || '');
      if (lastNameCompare !== 0) {
        return lastNameCompare;
      }
      // If last names are the same, sort by first name
      return (a.employee?.firstName || '').localeCompare(b.employee?.firstName || '');
    });

    return filtered;
  }, [payrolls, selectedWeekDate, selectedEmployeeId]);

  // Calculate grand totals for Gross Pay, Deductions, and Net Pay
  const grandTotals = useMemo(() => {
    const totals = filteredPayrolls.reduce(
      (acc, payroll) => {
        acc.grossPay += payroll.grossPay;
        acc.deductions += payroll.deductions;
        acc.netPay += payroll.netPay;
        return acc;
      },
      { grossPay: 0, deductions: 0, netPay: 0 }
    );
    return totals;
  }, [filteredPayrolls]);

  const handleCreate = async (formData: FormData) => {
    setIsCreating(true);
    try {
      const data = {
        employeeId: formData.get('employeeId') as string,
        dailyRate: parseFloat(formData.get('dailyRate') as string),
        daysWorked: parseFloat(formData.get('daysWorked') as string),
        basicPay: formData.get('basicPay') ? parseFloat(formData.get('basicPay') as string) : undefined,
        commissionPay: formData.get('commissionPay') ? parseFloat(formData.get('commissionPay') as string) : undefined,
        overtimePay: formData.get('overtimePay') ? parseFloat(formData.get('overtimePay') as string) : undefined,
        grossPay: formData.get('grossPay') ? parseFloat(formData.get('grossPay') as string) : undefined,
        cashAdvance: formData.get('cashAdvance') ? parseFloat(formData.get('cashAdvance') as string) : undefined,
        sss: formData.get('sss') ? parseFloat(formData.get('sss') as string) : undefined,
        philhealth: formData.get('philhealth') ? parseFloat(formData.get('philhealth') as string) : undefined,
        loan1: formData.get('loan1') ? parseFloat(formData.get('loan1') as string) : undefined,
        loan2: formData.get('loan2') ? parseFloat(formData.get('loan2') as string) : undefined,
        deductions: formData.get('deductions') ? parseFloat(formData.get('deductions') as string) : undefined,
        netPay: formData.get('netPay') ? parseFloat(formData.get('netPay') as string) : undefined,
        date: formData.get('date') as string,
      };
      
      // Optimistic update: use returned payroll object instead of fetching all
      const newPayroll = await payrollApi.create(data);
      setPayrolls(prev => [newPayroll, ...prev]);
      setShowCreateForm(false);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to create payroll. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdate = async (formData: FormData) => {
    if (editingPayroll) {
      setIsUpdating(true);
      try {
        // Preserve current selected week before update
        setPreservedWeek(selectedWeekDate);
        
        const data = {
          employeeId: formData.get('employeeId') as string,
          dailyRate: parseFloat(formData.get('dailyRate') as string),
          daysWorked: parseFloat(formData.get('daysWorked') as string),
          basicPay: formData.get('basicPay') ? parseFloat(formData.get('basicPay') as string) : undefined,
          commissionPay: formData.get('commissionPay') ? parseFloat(formData.get('commissionPay') as string) : undefined,
          overtimePay: formData.get('overtimePay') ? parseFloat(formData.get('overtimePay') as string) : undefined,
          grossPay: formData.get('grossPay') ? parseFloat(formData.get('grossPay') as string) : undefined,
          cashAdvance: formData.get('cashAdvance') ? parseFloat(formData.get('cashAdvance') as string) : undefined,
          sss: formData.get('sss') ? parseFloat(formData.get('sss') as string) : undefined,
          philhealth: formData.get('philhealth') ? parseFloat(formData.get('philhealth') as string) : undefined,
          loan1: formData.get('loan1') ? parseFloat(formData.get('loan1') as string) : undefined,
          loan2: formData.get('loan2') ? parseFloat(formData.get('loan2') as string) : undefined,
          deductions: formData.get('deductions') ? parseFloat(formData.get('deductions') as string) : undefined,
          netPay: formData.get('netPay') ? parseFloat(formData.get('netPay') as string) : undefined,
          date: formData.get('date') as string,
        };
        
        // Optimistic update: use returned payroll object instead of fetching all
        const updatedPayroll = await payrollApi.update(editingPayroll.id, data);
        setPayrolls(prev => prev.map(p => p.id === editingPayroll.id ? updatedPayroll : p));
        setEditingPayroll(null);
      } catch (error) {
        alert(error instanceof Error ? error.message : 'Failed to update payroll. Please try again.');
      } finally {
        setIsUpdating(false);
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this payroll record?')) {
      setIsDeleting(prev => new Set(prev).add(id));
      try {
        await payrollApi.delete(id);
        // Optimistic update: remove payroll from local state immediately
        setPayrolls(prev => prev.filter(p => p.id !== id));
      } catch (error) {
        alert(error instanceof Error ? error.message : 'Failed to delete payroll. Please try again.');
      } finally {
        setIsDeleting(prev => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }
    }
  };

  const handleGenerateWeekly = async (formData: FormData) => {
    setIsGeneratingWeekly(true);
    try {
      const data = {
        weekDate: formData.get('weekDate') as string,
        defaultDailyRate: parseFloat(formData.get('defaultDailyRate') as string) || 0,
        defaultDaysWorked: parseFloat(formData.get('defaultDaysWorked') as string) || 0,
        defaultCommissionPay: parseFloat(formData.get('defaultCommissionPay') as string) || 0,
        defaultOvertimePay: parseFloat(formData.get('defaultOvertimePay') as string) || 0,
        defaultCashAdvance: parseFloat(formData.get('defaultCashAdvance') as string) || 0,
        defaultSss: parseFloat(formData.get('defaultSss') as string) || 0,
        defaultPhilhealth: parseFloat(formData.get('defaultPhilhealth') as string) || 0,
        defaultLoan1: parseFloat(formData.get('defaultLoan1') as string) || 0,
        defaultLoan2: parseFloat(formData.get('defaultLoan2') as string) || 0,
      };
      
      await payrollApi.generateWeekly(data);
      setShowWeeklyForm(false);
      // For weekly generation, we need to fetch all since multiple records are created
      // But we don't need router.refresh() since we're updating local state
      const freshPayrolls = await payrollApi.getAll();
      setPayrolls(freshPayrolls);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to generate weekly payrolls. Please try again.');
    } finally {
      setIsGeneratingWeekly(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Controls */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center flex-wrap">
            <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
              <label className="text-sm font-medium text-slate-300">
                Filter by Week:
              </label>
              {availableWeeks.length > 0 ? (
                <select
                  value={selectedWeekDate}
                  onChange={(e) => {
                    setSelectedWeekDate(e.target.value);
                    setIsManualSelection(true); // Mark as manual selection to prevent auto-reset
                  }}
                  className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                >
                  {availableWeeks.map((weekDate) => {
                    // Parse date string as local date (YYYY-MM-DD format)
                    const [year, month, day] = weekDate.split('-').map(Number);
                    const weekStart = new Date(year, month - 1, day);
                    const weekEnd = new Date(weekStart);
                    weekEnd.setDate(weekEnd.getDate() + 6);
                    const isCurrentWeek = weekDate === getCurrentWeekStart();
                    return (
                      <option key={weekDate} value={weekDate} className="bg-slate-800">
                        {weekStart.toLocaleDateString()} - {weekEnd.toLocaleDateString()}{isCurrentWeek ? ' (Current)' : ''}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <div className="text-sm text-slate-400 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2">
                  No payroll weeks available
                </div>
              )}
              {availableWeeks.length > 0 && (
                <button
                  onClick={() => {
                    const currentWeek = getCurrentWeekStart();
                    if (availableWeeks.includes(currentWeek)) {
                      setSelectedWeekDate(currentWeek);
                      setIsManualSelection(true); // Mark as manual selection
                    } else {
                      alert('Current week does not have payroll records yet.');
                    }
                  }}
                  className="bg-violet-600 hover:bg-violet-700 text-white px-3 py-2 rounded-lg transition-colors duration-200 text-sm"
                >
                  Current Week
                </button>
              )}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
              <label className="text-sm font-medium text-slate-300">
                Filter by Employee:
              </label>
              <select
                value={selectedEmployeeId}
                onChange={(e) => setSelectedEmployeeId(e.target.value)}
                className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <option value="all" className="bg-slate-800">All Employees</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id} className="bg-slate-800">
                    {employee.firstName} {employee.lastName}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setShowWeeklyForm(true)}
              disabled={isGeneratingWeekly}
              className={`bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 text-sm ${
                isGeneratingWeekly ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isGeneratingWeekly ? 'Generating...' : 'Generate Weekly Payrolls'}
            </button>
            <button
              onClick={() => setShowCreateForm(true)}
              disabled={isCreating}
              className={`bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 text-sm ${
                isCreating ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isCreating ? 'Creating...' : 'Create Payroll'}
            </button>
          </div>
        </div>
        
        {/* Week Info Display */}
        <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4">
          <p className="text-sm text-slate-300">
            Showing payrolls for week: <strong className="text-violet-400">
              {(() => {
                // Parse date string as local date (YYYY-MM-DD format)
                const [year, month, day] = selectedWeekDate.split('-').map(Number);
                const weekStart = new Date(year, month - 1, day);
                const weekEnd = new Date(weekStart);
                weekEnd.setDate(weekEnd.getDate() + 6);
                return `${weekStart.toLocaleDateString()} - ${weekEnd.toLocaleDateString()}`;
              })()}
            </strong>
            {filteredPayrolls.length > 0 && ` (${filteredPayrolls.length} record${filteredPayrolls.length !== 1 ? 's' : ''})`}
          </p>
        </div>
      </div>

      {/* Forms */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 overflow-y-auto py-8">
          <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl max-w-2xl w-full mx-4 my-8 max-h-[90vh] overflow-y-auto shadow-2xl">
            <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-500 mb-4 sticky top-0 bg-slate-800 pb-2 border-b border-slate-700">Create Payroll</h3>
            <PayrollForm
              employees={employees}
              onSubmit={handleCreate}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        </div>
      )}

      {showWeeklyForm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 overflow-y-auto py-8">
          <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl max-w-2xl w-full mx-4 my-8 max-h-[90vh] overflow-y-auto shadow-2xl">
            <h3 className="text-xl text-center font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-500 mb-4 sticky top-0 bg-slate-800 pb-2 border-b border-slate-700">Generate Weekly Payrolls</h3>
            <WeeklyGenerationForm
              onSubmit={handleGenerateWeekly}
              onCancel={() => setShowWeeklyForm(false)}
            />
          </div>
        </div>
      )}

      {editingPayroll && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 overflow-y-auto py-8">
          <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl max-w-2xl w-full mx-4 my-8 max-h-[90vh] overflow-y-auto shadow-2xl">
            <h3 className="text-xl text-center font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-500 mb-4 sticky top-0 bg-slate-800 pb-2 border-b border-slate-700">Update Payroll</h3>
            <PayrollForm
              key={editingPayroll.id}
              employees={employees}
              payroll={editingPayroll || undefined}
              onSubmit={handleUpdate}
              onCancel={() => setEditingPayroll(null)}
            />
          </div>
        </div>
      )}

      {/* Payroll Table */}
      <div className="overflow-x-auto -mx-6 sm:mx-0">
        {filteredPayrolls.length === 0 ? (
          <div className="text-center py-10 text-slate-400 bg-slate-800/50 border border-slate-700 rounded-xl p-6">
            No payroll records found for the selected week.
          </div>
        ) : (
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl shadow-xl overflow-hidden min-w-full">
            <table className="w-full border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-slate-900/50 border-b border-slate-700">
                  <th className="px-2 py-4 text-left text-sm font-semibold text-slate-200 whitespace-nowrap">Employee</th>
                  <th className="px-2 py-4 text-left text-sm font-semibold text-slate-200 whitespace-nowrap">Date</th>
                  <th className="px-2 py-4 text-right text-sm font-semibold text-slate-200 whitespace-nowrap">Daily Rate</th>
                  <th className="px-2 py-4 text-right text-sm font-semibold text-slate-200 whitespace-nowrap">Days</th>
                  <th className="px-2 py-4 text-right text-sm font-semibold text-slate-200 whitespace-nowrap">Basic Pay</th>
                  <th className="px-2 py-4 text-right text-sm font-semibold text-slate-200 whitespace-nowrap">Commission</th>
                  <th className="px-2 py-4 text-right text-sm font-semibold text-slate-200 whitespace-nowrap">Overtime</th>
                  <th className="px-2 py-4 text-right text-sm font-semibold text-slate-200 whitespace-nowrap">Gross Pay</th>
                  <th className="px-2 py-4 text-right text-sm font-semibold text-slate-200 whitespace-nowrap">Deductions</th>
                  <th className="px-2 py-4 text-right text-sm font-semibold text-slate-200 whitespace-nowrap">Net Pay</th>
                  <th className="px-2 py-4 text-center text-sm font-semibold text-slate-200 whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayrolls.map((payroll) => (
                  <tr key={payroll.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors duration-200">
                    <td className="px-1 py-4 text-slate-300 font-medium whitespace-nowrap">
                      {payroll.employee?.firstName || ''} {payroll.employee?.lastName || ''}
                    </td>
                    <td className="px-1 py-4 text-slate-400 whitespace-nowrap">
                      {new Date(payroll.date).toLocaleDateString()}
                    </td>
                    <td className="px-1 py-4 text-slate-300 text-right whitespace-nowrap">
                      {formatCurrency(payroll.dailyRate)}
                    </td>
                    <td className="px-1 py-4 text-slate-300 text-right whitespace-nowrap">
                      {formatNumber(payroll.daysWorked, 2)}
                    </td>
                    <td className="px-1 py-4 text-slate-300 text-right whitespace-nowrap">
                      {formatCurrency(payroll.basicPay)}
                    </td>
                    <td className="px-1 py-4 text-slate-300 text-right whitespace-nowrap">
                      {formatCurrency(payroll.commissionPay)}
                    </td>
                    <td className="px-1 py-4 text-slate-300 text-right whitespace-nowrap">
                      {formatCurrency(payroll.overtimePay)}
                    </td>
                    <td className="px-1 py-4 text-slate-300 text-right whitespace-nowrap">
                      {formatCurrency(payroll.grossPay)}
                    </td>
                    <td className="px-1 py-4 text-slate-300 text-right whitespace-nowrap">
                      {formatCurrency(payroll.deductions)}
                    </td>
                    <td className="px-1 py-4 text-violet-400 font-semibold text-right whitespace-nowrap">
                      {formatCurrency(payroll.netPay)}
                    </td>
                    <td className="px-1 py-4 whitespace-nowrap">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => setEditingPayroll(payroll)}
                          className="bg-violet-600 hover:bg-violet-700 text-white px-3 py-1 rounded-lg transition-colors duration-200 text-sm whitespace-nowrap"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(payroll.id)}
                          disabled={isDeleting.has(payroll.id)}
                          className={`bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg transition-colors duration-200 text-sm whitespace-nowrap ${
                            isDeleting.has(payroll.id) ? 'opacity-50 cursor-not-allowed' : ''
                          }`}
                        >
                          {isDeleting.has(payroll.id) ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-900/70 border-t-2 border-slate-600">
                  <td colSpan={7} className="px-2 py-4 text-right font-bold text-slate-200 whitespace-nowrap">
                    Grand Total:
                  </td>
                  <td className="px-2 py-4 text-right font-bold text-slate-200 whitespace-nowrap">
                    {formatCurrency(grandTotals.grossPay)}
                  </td>
                  <td className="px-2 py-4 text-right font-bold text-slate-200 whitespace-nowrap">
                    {formatCurrency(grandTotals.deductions)}
                  </td>
                  <td className="px-2 py-4 text-right font-bold text-violet-400 whitespace-nowrap">
                    {formatCurrency(grandTotals.netPay)}
                  </td>
                  <td className="px-2 py-4"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

