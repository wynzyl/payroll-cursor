'use client';

import { useState, useMemo, useEffect } from 'react';
import { createPayroll } from '@/actions/payroll/action_Create_payroll';
import { updatePayroll } from '@/actions/payroll/action_Update_payroll';
import { deletePayroll } from '@/actions/payroll/action_Delete_payroll';
import { generateWeeklyPayrolls } from '@/actions/payroll/action_Generate_weekly_payrolls';
import PayrollForm from './PayrollForm';
import WeeklyGenerationForm from './WeeklyGenerationForm';

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
}

interface Payroll {
  id: string;
  employeeId: string;
  dailyRate: number;
  hoursWorked: number;
  basicPay: number;
  overtimePay: number;
  grossPay: number;
  cashAdvance: number;
  sss: number;
  philhealth: number;
  loan1: number;
  loan2: number;
  deductions: number;
  netPay: number;
  date: string; // ISO string from server
  employee: Employee;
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

// Get current week start date (Monday)
function getCurrentWeekStart(): string {
  const today = new Date();
  const weekStart = getWeekStartDate(today);
  return weekStart.toISOString().split('T')[0];
}

export default function PayrollClient({ initialPayrolls, employees }: PayrollClientProps) {
  const [payrolls] = useState(initialPayrolls);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showWeeklyForm, setShowWeeklyForm] = useState(false);
  const [editingPayroll, setEditingPayroll] = useState<Payroll | null>(null);

  // Get unique weeks from payrolls for the week picker
  const availableWeeks = useMemo(() => {
    const weekSet = new Set<string>();
    payrolls.forEach(payroll => {
      const weekStart = getWeekStartDate(new Date(payroll.date));
      weekSet.add(weekStart.toISOString().split('T')[0]);
    });
    return Array.from(weekSet).sort().reverse(); // Most recent first
  }, [payrolls]);

  // Determine default week: current week if it has payrolls, otherwise most recent week
  const getDefaultWeekDate = () => {
    const currentWeek = getCurrentWeekStart();
    if (availableWeeks.includes(currentWeek)) {
      return currentWeek;
    }
    // Return most recent week that has payrolls, or current week if none exist
    return availableWeeks.length > 0 ? availableWeeks[0] : currentWeek;
  };

  const [selectedWeekDate, setSelectedWeekDate] = useState<string>(getDefaultWeekDate());

  // Update selected week when available weeks change (e.g., after generating new payrolls)
  // Prioritize current week if it has payrolls
  useEffect(() => {
    if (availableWeeks.length === 0) return;
    
    const currentWeek = getCurrentWeekStart();
    const currentSelection = getWeekStartDate(new Date(selectedWeekDate)).toISOString().split('T')[0];
    
    // If current week has payrolls, always prefer it
    if (availableWeeks.includes(currentWeek)) {
      if (selectedWeekDate !== currentWeek) {
        setSelectedWeekDate(currentWeek);
      }
    } 
    // If current selection is invalid, select most recent week
    else if (!availableWeeks.includes(currentSelection)) {
      setSelectedWeekDate(availableWeeks[0]);
    }
  }, [availableWeeks]); // Only depend on availableWeeks to avoid loops

  // Filter payrolls by selected week and employee
  const filteredPayrolls = useMemo(() => {
    const selectedWeekStart = getWeekStartDate(new Date(selectedWeekDate));
    
    let filtered = payrolls.filter(payroll => {
      const payrollWeekStart = getWeekStartDate(new Date(payroll.date));
      return payrollWeekStart.getTime() === selectedWeekStart.getTime();
    });

    if (selectedEmployeeId !== 'all') {
      filtered = filtered.filter(p => p.employeeId === selectedEmployeeId);
    }

    return filtered;
  }, [payrolls, selectedWeekDate, selectedEmployeeId]);

  const handleCreate = async (formData: FormData) => {
    await createPayroll(formData);
    setShowCreateForm(false);
    window.location.reload();
  };

  const handleUpdate = async (formData: FormData) => {
    if (editingPayroll) {
      await updatePayroll(editingPayroll.id, formData);
      setEditingPayroll(null);
      window.location.reload();
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this payroll record?')) {
      await deletePayroll(id);
      window.location.reload();
    }
  };

  const handleGenerateWeekly = async (formData: FormData) => {
    try {
      await generateWeeklyPayrolls(formData);
      setShowWeeklyForm(false);
      window.location.reload();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to generate weekly payrolls. Please try again.');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Controls */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center flex-wrap">
            <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
              <label className="text-sm font-medium text-blue-500">
                Filter by Week:
              </label>
              {availableWeeks.length > 0 ? (
                <select
                  value={selectedWeekDate}
                  onChange={(e) => setSelectedWeekDate(e.target.value)}
                  className="border border-blue-500 rounded px-3 py-2 text-sm text-blue-700 bg-white"
                >
                  {availableWeeks.map((weekDate) => {
                    const weekStart = getWeekStartDate(new Date(weekDate));
                    const weekEnd = new Date(weekStart);
                    weekEnd.setDate(weekEnd.getDate() + 6);
                    const isCurrentWeek = weekDate === getCurrentWeekStart();
                    return (
                      <option key={weekDate} value={weekDate}>
                        {weekStart.toLocaleDateString()} - {weekEnd.toLocaleDateString()}{isCurrentWeek ? ' (Current)' : ''}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <div className="text-sm text-blue-700 bg-white border border-blue-500 rounded px-3 py-2">
                  No payroll weeks available
                </div>
              )}
              {availableWeeks.length > 0 && (
                <button
                  onClick={() => {
                    const currentWeek = getCurrentWeekStart();
                    if (availableWeeks.includes(currentWeek)) {
                      setSelectedWeekDate(currentWeek);
                    } else {
                      alert('Current week does not have payroll records yet.');
                    }
                  }}
                  className="bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-700 text-sm"
                >
                  Current Week
                </button>
              )}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
              <label className="text-sm font-medium text-blue-500">
                Filter by Employee:
              </label>
              <select
                value={selectedEmployeeId}
                onChange={(e) => setSelectedEmployeeId(e.target.value)}
                className="border border-blue-500 rounded px-3 py-2 text-sm text-blue-700 bg-white"
              >
                <option value="all">All Employees</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.firstName} {employee.lastName}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setShowWeeklyForm(true)}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm"
            >
              Generate Weekly Payrolls
            </button>
            <button
              onClick={() => setShowCreateForm(true)}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm"
            >
              Create Payroll
            </button>
          </div>
        </div>
        
        {/* Week Info Display */}
        <div className="bg-blue-50 border border-blue-200 rounded p-3">
          <p className="text-sm text-blue-700">
            Showing payrolls for week: <strong>
              {(() => {
                const weekStart = getWeekStartDate(new Date(selectedWeekDate));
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto py-8">
          <div className="bg-white p-6 rounded-lg max-w-2xl w-full mx-4 my-8 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-blue-500 mb-4 sticky top-0 bg-white pb-2 border-b">Create Payroll</h3>
            <PayrollForm
              employees={employees}
              onSubmit={handleCreate}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        </div>
      )}

      {showWeeklyForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto py-8">
          <div className="bg-white p-6 rounded-lg max-w-2xl w-full mx-4 my-8 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-blue-500 mb-4 sticky top-0 bg-white pb-2 border-b">Generate Weekly Payrolls</h3>
            <WeeklyGenerationForm
              onSubmit={handleGenerateWeekly}
              onCancel={() => setShowWeeklyForm(false)}
            />
          </div>
        </div>
      )}

      {editingPayroll && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto py-8">
          <div className="bg-white p-6 rounded-lg max-w-2xl w-full mx-4 my-8 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-blue-500 mb-4 sticky top-0 bg-white pb-2 border-b">Update Payroll</h3>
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
      <div className="overflow-x-auto">
        {filteredPayrolls.length === 0 ? (
          <div className="text-center py-10 text-blue-700 bg-white p-4 rounded">
            No payroll records found for the selected week.
          </div>
        ) : (
          <table className="w-full border-collapse border border-gray-300 bg-white">
            <thead>
              <tr className="bg-blue-100">
                <th className="border border-gray-300 px-4 py-2 text-left text-blue-700">Employee</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-blue-700">Date</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-blue-700">Daily Rate</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-blue-700">Hours</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-blue-700">Basic Pay</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-blue-700">Overtime</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-blue-700">Gross Pay</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-blue-700">Deductions</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-blue-700">Net Pay</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-blue-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayrolls.map((payroll) => (
                <tr key={payroll.id} className="bg-white hover:bg-blue-200">
                  <td className="border border-gray-300 px-4 py-2 text-blue-700">
                    {payroll.employee.firstName} {payroll.employee.lastName}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-blue-700">
                    {new Date(payroll.date).toLocaleDateString()}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-blue-700">
                    ${(payroll.dailyRate ?? 0).toFixed(2)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-blue-700">
                    {(payroll.hoursWorked ?? 0).toFixed(2)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-blue-700">
                    ${(payroll.basicPay ?? 0).toFixed(2)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-blue-700">
                    ${(payroll.overtimePay ?? 0).toFixed(2)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-blue-700">
                    ${(payroll.grossPay ?? 0).toFixed(2)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-blue-700">
                    ${(payroll.deductions ?? 0).toFixed(2)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-blue-700 font-semibold">
                    ${(payroll.netPay ?? 0).toFixed(2)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingPayroll(payroll)}
                        className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-700 text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(payroll.id)}
                        className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-700 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

