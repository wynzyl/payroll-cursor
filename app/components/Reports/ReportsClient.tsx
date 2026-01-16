'use client';

import { useState, useMemo } from 'react';
import { generatePayrollDeductionsPDF } from '@/lib/utils/pdf-export';

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
}

interface Payroll {
  id: string;
  employeeId: string;
  sss: number;
  philhealth: number;
  loan1: number;
  loan2: number;
  cashAdvance: number;
  date: string; // ISO string from server
  employee: Employee;
}

interface ReportsClientProps {
  initialPayrolls: Payroll[];
  employees: { id: string; firstName: string; lastName: string }[];
}

interface EmployeeDeductions {
  employee: Employee;
  sss: number;
  philhealth: number;
  loan1: number;
  loan2: number;
  cashAdvance: number;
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

// Get month name from number (1-12)
function getMonthName(month: number): string {
  const date = new Date(2000, month - 1, 1);
  return date.toLocaleString('en-US', { month: 'long' });
}

export default function ReportsClient({ initialPayrolls, employees }: ReportsClientProps) {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1; // 1-12
  const currentYear = currentDate.getFullYear();

  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('all');

  // Get available years from payroll data
  const availableYears = useMemo(() => {
    const yearSet = new Set<number>();
    initialPayrolls.forEach(payroll => {
      const payrollDate = new Date(payroll.date);
      yearSet.add(payrollDate.getFullYear());
    });
    return Array.from(yearSet).sort((a, b) => b - a); // Most recent first
  }, [initialPayrolls]);

  // Filter and aggregate payrolls by employee for selected month/year
  const employeeDeductions = useMemo(() => {
    // Filter payrolls by month, year, and employee
    const filtered = initialPayrolls.filter(payroll => {
      const payrollDate = new Date(payroll.date);
      const payrollMonth = payrollDate.getMonth() + 1; // 1-12
      const payrollYear = payrollDate.getFullYear();

      const matchesMonth = payrollMonth === selectedMonth;
      const matchesYear = payrollYear === selectedYear;
      const matchesEmployee = selectedEmployeeId === 'all' || payroll.employeeId === selectedEmployeeId;

      return matchesMonth && matchesYear && matchesEmployee;
    });

    // Group by employee and aggregate deductions
    const employeeMap = new Map<string, EmployeeDeductions>();

    filtered.forEach(payroll => {
      const existing = employeeMap.get(payroll.employeeId);
      
      if (existing) {
        // Add to existing totals
        existing.sss += payroll.sss;
        existing.philhealth += payroll.philhealth;
        existing.loan1 += payroll.loan1;
        existing.loan2 += payroll.loan2;
        existing.cashAdvance += payroll.cashAdvance;
      } else {
        // Create new entry
        employeeMap.set(payroll.employeeId, {
          employee: payroll.employee,
          sss: payroll.sss,
          philhealth: payroll.philhealth,
          loan1: payroll.loan1,
          loan2: payroll.loan2,
          cashAdvance: payroll.cashAdvance,
        });
      }
    });

    // Convert to array and sort by last name, then first name (case-insensitive)
    const result = Array.from(employeeMap.values());
    result.sort((a, b) => {
      const lastNameA = (a.employee.lastName || '').toLowerCase();
      const lastNameB = (b.employee.lastName || '').toLowerCase();
      const lastNameCompare = lastNameA.localeCompare(lastNameB);
      if (lastNameCompare !== 0) {
        return lastNameCompare;
      }
      const firstNameA = (a.employee.firstName || '').toLowerCase();
      const firstNameB = (b.employee.firstName || '').toLowerCase();
      return firstNameA.localeCompare(firstNameB);
    });

    return result;
  }, [initialPayrolls, selectedMonth, selectedYear, selectedEmployeeId]);

  // Calculate totals for footer
  const totals = useMemo(() => {
    return employeeDeductions.reduce(
      (acc, emp) => {
        acc.sss += emp.sss;
        acc.philhealth += emp.philhealth;
        acc.loan1 += emp.loan1;
        acc.loan2 += emp.loan2;
        acc.cashAdvance += emp.cashAdvance;
        return acc;
      },
      { sss: 0, philhealth: 0, loan1: 0, loan2: 0, cashAdvance: 0 }
    );
  }, [employeeDeductions]);

  // Get selected employee name for PDF
  const selectedEmployeeName = useMemo(() => {
    if (selectedEmployeeId === 'all') return undefined;
    const employee = employees.find(emp => emp.id === selectedEmployeeId);
    return employee ? `${employee.firstName} ${employee.lastName}` : undefined;
  }, [selectedEmployeeId, employees]);

  // Handle PDF export
  const handleExportPDF = () => {
    if (employeeDeductions.length === 0) {
      alert('No data to export. Please select a period with payroll data.');
      return;
    }
    generatePayrollDeductionsPDF(
      employeeDeductions,
      totals,
      selectedMonth,
      selectedYear,
      selectedEmployeeId,
      selectedEmployeeName
    );
  };

  // Handle print
  const handlePrint = () => {
    if (employeeDeductions.length === 0) {
      alert('No data to print. Please select a period with payroll data.');
      return;
    }
    window.print();
  };

  return (
    <div className="flex flex-col gap-6 print:gap-2">
      {/* Print-only Title - Compact */}
      <div className="hidden print:block mb-1">
        <p className="text-xs text-gray-700 mb-0.5">
          Period: {getMonthName(selectedMonth)} {selectedYear}
          {selectedEmployeeName && ` | Employee: ${selectedEmployeeName}`}
        </p>
        <p className="text-xs text-gray-600">
          Generated: {new Date().toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </p>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between flex-wrap print:hidden">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center flex-wrap">
          <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
            <label className="text-sm font-medium text-slate-300">
              Filter by Month:
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                <option key={month} value={month} className="bg-slate-800">
                  {getMonthName(month)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
            <label className="text-sm font-medium text-slate-300">
              Filter by Year:
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {availableYears.length > 0 ? (
                availableYears.map((year) => (
                  <option key={year} value={year} className="bg-slate-800">
                    {year}
                  </option>
                ))
              ) : (
                <option value={currentYear} className="bg-slate-800">
                  {currentYear}
                </option>
              )}
            </select>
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
        
        {/* Export and Print Buttons */}
        <div className="flex gap-3 items-center">
          <button
            onClick={handleExportPDF}
            disabled={employeeDeductions.length === 0}
            className="bg-violet-600 hover:bg-violet-700 disabled:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export PDF
          </button>
          <button
            onClick={handlePrint}
            disabled={employeeDeductions.length === 0}
            className="bg-slate-700 hover:bg-slate-600 disabled:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print
          </button>
        </div>
      </div>

      {/* Period Info Display */}
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4 print:hidden">
        <p className="text-sm text-slate-300">
          Showing deductions for: <strong className="text-violet-400">
            {getMonthName(selectedMonth)} {selectedYear}
          </strong>
          {employeeDeductions.length > 0 && ` (${employeeDeductions.length} employee${employeeDeductions.length !== 1 ? 's' : ''})`}
        </p>
      </div>

      {/* Deductions Table */}
      <div className="overflow-x-auto -mx-6 sm:mx-0">
        {employeeDeductions.length === 0 ? (
          <div className="text-center py-10 text-slate-400 bg-slate-800/50 border border-slate-700 rounded-xl p-6">
            No deduction records found for {getMonthName(selectedMonth)} {selectedYear}.
          </div>
        ) : (
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl shadow-xl overflow-hidden min-w-full print:bg-white print:border-gray-300 print:shadow-none print:rounded-none">
            <table className="w-full border-collapse min-w-[700px] print:min-w-full">
              <thead>
                <tr className="bg-slate-900/50 border-b border-slate-700 print:bg-gray-200 print:border-gray-400">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200 whitespace-nowrap print:text-gray-900 print:px-3 print:py-2">Employee</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-200 whitespace-nowrap print:text-gray-900 print:px-3 print:py-2">SSS</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-200 whitespace-nowrap print:text-gray-900 print:px-3 print:py-2">Philhealth</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-200 whitespace-nowrap print:text-gray-900 print:px-3 print:py-2">Loan1</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-200 whitespace-nowrap print:text-gray-900 print:px-3 print:py-2">Loan2</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-200 whitespace-nowrap print:text-gray-900 print:px-3 print:py-2">Cash Advance</th>
                </tr>
              </thead>
              <tbody>
                {employeeDeductions.map((emp, index) => (
                  <tr 
                    key={emp.employee.id} 
                    className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors duration-200 print:border-gray-300 print:hover:bg-transparent"
                  >
                    <td className="px-6 py-4 text-slate-300 font-medium whitespace-nowrap print:text-gray-800 print:px-3 print:py-2">
                      {emp.employee.firstName} {emp.employee.lastName}
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-right whitespace-nowrap print:text-gray-800 print:px-3 print:py-2">
                      {formatCurrency(emp.sss)}
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-right whitespace-nowrap print:text-gray-800 print:px-3 print:py-2">
                      {formatCurrency(emp.philhealth)}
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-right whitespace-nowrap print:text-gray-800 print:px-3 print:py-2">
                      {formatCurrency(emp.loan1)}
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-right whitespace-nowrap print:text-gray-800 print:px-3 print:py-2">
                      {formatCurrency(emp.loan2)}
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-right whitespace-nowrap print:text-gray-800 print:px-3 print:py-2">
                      {formatCurrency(emp.cashAdvance)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-900/70 border-t-2 border-slate-600 print:bg-gray-300 print:border-gray-500">
                  <td className="px-6 py-4 text-right font-bold text-violet-400 whitespace-nowrap print:text-gray-900 print:px-3 print:py-2">
                    Total:
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-violet-400 whitespace-nowrap print:text-gray-900 print:px-3 print:py-2">
                    {formatCurrency(totals.sss)}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-violet-400 whitespace-nowrap print:text-gray-900 print:px-3 print:py-2">
                    {formatCurrency(totals.philhealth)}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-violet-400 whitespace-nowrap print:text-gray-900 print:px-3 print:py-2">
                    {formatCurrency(totals.loan1)}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-violet-400 whitespace-nowrap print:text-gray-900 print:px-3 print:py-2">
                    {formatCurrency(totals.loan2)}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-violet-400 whitespace-nowrap print:text-gray-900 print:px-3 print:py-2">
                    {formatCurrency(totals.cashAdvance)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
