import prisma from '@/prisma/client';
import ReportsClient from './ReportsClient';

export default async function Reports() {
  try {
    // Fetch payrolls with employee relations
    const payrollsRaw = await prisma.$queryRaw<Array<{
      id: string;
      employeeId: string;
      sss: number;
      philhealth: number;
      loan1: number;
      loan2: number;
      cashAdvance: number;
      date: Date;
    }>>`
      SELECT 
        p.id,
        p."employeeId",
        p."sss",
        p."philhealth",
        p."loan1",
        p."loan2",
        p."cashAdvance",
        p."date"
      FROM "Payroll" p
      ORDER BY p."date" DESC
    `;

    // Fetch employees
    const employees = await prisma.employee.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
      },
      orderBy: {
        lastName: 'asc',
      },
    });

    // Create employee map for quick lookup
    const employeeMap = new Map(employees.map(emp => [emp.id, emp]));
    
    // Serialize dates to strings for client component
    const serializedPayrolls = payrollsRaw.map(payroll => {
      const employee = employeeMap.get(payroll.employeeId);
      if (!employee) {
        throw new Error(`Employee not found for payroll ${payroll.id}`);
      }
      
      return {
        id: payroll.id,
        employeeId: payroll.employeeId,
        sss: payroll.sss,
        philhealth: payroll.philhealth,
        loan1: payroll.loan1,
        loan2: payroll.loan2,
        cashAdvance: payroll.cashAdvance,
        date: payroll.date.toISOString(),
        employee: {
          id: employee.id,
          firstName: employee.firstName,
          lastName: employee.lastName,
          email: employee.email,
        },
      };
    });

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-4">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8">
          <div className="flex flex-col gap-6">
            <div className="text-center mb-6 pt-4">
              <h1 className="text-4xl font-bold mb-2">
                <span className=" text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-500">Reports</span>
              </h1>
              <div className="h-1 w-20 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full mx-auto"></div>
            </div>
            <ReportsClient initialPayrolls={serializedPayrolls} employees={employees} />
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('Error loading reports:', error);
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-4">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8">
          <div className="flex flex-col gap-6">
            <div className="text-center mb-6 pt-4">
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