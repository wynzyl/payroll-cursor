import { payrollService } from '@/server/services/payroll.service';
import { employeeService } from '@/server/services/employee.service';
import ReportsClient from './ReportsClient';

// Force dynamic rendering to prevent build-time database access
export const dynamic = 'force-dynamic';

export default async function Reports() {
  try {
    const [payrolls, employees] = await Promise.all([
      payrollService.getAllPayrolls(),
      employeeService.getAllEmployees(),
    ]);

    // Filter payrolls to only include needed fields for reports
    const serializedPayrolls = payrolls.map(payroll => ({
      id: payroll.id,
      employeeId: payroll.employeeId,
      sss: payroll.sss,
      philhealth: payroll.philhealth,
      loan1: payroll.loan1,
      loan2: payroll.loan2,
      cashAdvance: payroll.cashAdvance,
      date: typeof payroll.date === 'string' ? payroll.date : payroll.date.toISOString(),
      employee: payroll.employee!,
    }));

    // Filter employees to only include needed fields
    const employeesForClient = employees.map(emp => ({
      id: emp.id,
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
    }));

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-4 print:bg-white print:p-0">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8 print:max-w-full print:px-0 print:py-1">
          <div className="flex flex-col gap-6 print:gap-1">
            <div className="text-center mb-6 pt-4 print:hidden">
              <h1 className="text-4xl font-bold mb-2">
                <span className=" text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-500">Reports</span>
              </h1>
              <div className="h-1 w-20 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full mx-auto"></div>
            </div>
            <ReportsClient initialPayrolls={serializedPayrolls} employees={employeesForClient} />
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('Error loading reports:', error);
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-4 print:bg-white print:p-0">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8 print:max-w-full print:px-0 print:py-1">
          <div className="flex flex-col gap-6 print:gap-1">
            <div className="text-center mb-6 pt-4 print:hidden">
              <h1 className="text-4xl font-bold mb-2">
                <span className=" text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-500">Reports</span>
              </h1>
              <div className="h-1 w-20 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full mx-auto"></div>
            </div>
            <div className="text-red-400 text-center bg-slate-800/50 border border-red-500/30 rounded-lg p-4">
              Error loading report data. Please check the console for details.
            </div>
          </div>
        </div>
      </div>
    );
  }
}