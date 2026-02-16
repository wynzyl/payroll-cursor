import { payrollService } from '@/server/services/payroll.service';
import { employeeService } from '@/server/services/employee.service';
import PayrollClient from './PayrollClient';

// Force dynamic rendering to prevent build-time database access
export const dynamic = 'force-dynamic';

export default async function Payroll() {
  try {
    const [payrolls, employees] = await Promise.all([
      payrollService.getAllPayrolls(),
      employeeService.getAllEmployees(),
    ]);

    // Filter employees to only include needed fields
    const employeesForClient = employees.map(emp => ({
      id: emp.id,
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
    }));

    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8">
          <div className="flex flex-col gap-6">
            <div className="text-center mb-4 pt-4 relative z-10">
              <h1 className='mt-4 text-4xl font-bold mb-2 block text-primary'>
                Payroll
              </h1>
              <div className="h-1 w-20 bg-primary rounded-full mx-auto"></div>
            </div>
            <PayrollClient initialPayrolls={payrolls} employees={employeesForClient} />
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('Error loading payrolls:', error);
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8">
          <div className="flex flex-col gap-4">
            <div className="text-center mb-4 pt-4 relative z-10">
              <h1 className='text-4xl font-bold mb-2 block text-primary'>
                Payroll
              </h1>
              <div className="h-1 w-20 bg-primary rounded-full mx-auto"></div>
            </div>
            <div className="text-destructive text-center bg-card/50 border border-destructive/30 rounded-lg p-4">
              Error loading payroll data. Please check the console for details.
            </div>
          </div>
        </div>
      </div>
    );
  }
}
