import prisma from '@/prisma/client';
import PayrollClient from './PayrollClient';

export default async function Payroll() {
  try {
    // One-time migration: rename hoursWorked to daysWorked if it exists
    try {
      await prisma.$executeRaw`
        DO $$ 
        BEGIN
          IF EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'Payroll' AND column_name = 'hoursWorked'
          ) THEN
            ALTER TABLE "Payroll" RENAME COLUMN "hoursWorked" TO "daysWorked";
          END IF;
        END $$;
      `;
    } catch (error) {
      // Ignore errors - column might already be renamed
    }

    // Fetch payrolls using raw SQL
    // After migration above, daysWorked should always exist
    // One-time migration: add commissionPay column if it doesn't exist
    try {
      await prisma.$executeRaw`
        DO $$ 
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'Payroll' AND column_name = 'commissionPay'
          ) THEN
            ALTER TABLE "Payroll" ADD COLUMN "commissionPay" DOUBLE PRECISION DEFAULT 0;
          END IF;
        END $$;
      `;
    } catch (error) {
      // Ignore errors - column might already exist
    }

    const payrollsRaw = await prisma.$queryRaw<Array<{
      id: string;
      employeeId: string;
      dailyRate: number;
      daysWorked: number | null;
      basicPay: number;
      commissionPay: number | null;
      overtimePay: number;
      grossPay: number;
      cashAdvance: number;
      sss: number;
      philhealth: number;
      loan1: number;
      loan2: number;
      deductions: number;
      netPay: number;
      date: Date;
      createdAt: Date;
      updatedAt: Date;
    }>>`
      SELECT 
        p.id,
        p."employeeId",
        p."dailyRate",
        p."daysWorked",
        p."basicPay",
        COALESCE(p."commissionPay", 0) as "commissionPay",
        p."overtimePay",
        p."grossPay",
        p."cashAdvance",
        p."sss",
        p."philhealth",
        p."loan1",
        p."loan2",
        p."deductions",
        p."netPay",
        p."date",
        p."createdAt",
        p."updatedAt"
      FROM "Payroll" p
      ORDER BY p."date" DESC
    `;

    // Fetch employees with email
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
        dailyRate: payroll.dailyRate,
        daysWorked: payroll.daysWorked ?? 0,
        basicPay: payroll.basicPay,
        commissionPay: payroll.commissionPay ?? 0,
        overtimePay: payroll.overtimePay,
        grossPay: payroll.grossPay,
        cashAdvance: payroll.cashAdvance,
        sss: payroll.sss,
        philhealth: payroll.philhealth,
        loan1: payroll.loan1,
        loan2: payroll.loan2,
        deductions: payroll.deductions,
        netPay: payroll.netPay,
        date: payroll.date.toISOString(),
        createdAt: payroll.createdAt.toISOString(),
        updatedAt: payroll.updatedAt.toISOString(),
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
            <div className="text-center mb-4 pt-4 relative z-10">
              <h1 className='mt-4 text-4xl font-bold mb-2 block' style={{ color: '#a78bfa', visibility: 'visible', opacity: 1 }}>
                Payroll
              </h1>
              <div className="h-1 w-20 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full mx-auto"></div>
            </div>
            <PayrollClient initialPayrolls={serializedPayrolls} employees={employees} />
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('Error loading payrolls:', error);
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8">
          <div className="flex flex-col gap-4">
            <div className="text-center mb-4 pt-4 relative z-10">
              <h1 className='text-4xl font-bold mb-2 block' style={{ color: '#a78bfa', visibility: 'visible', opacity: 1 }}>
                Payroll
              </h1>
              <div className="h-1 w-20 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full mx-auto"></div>
            </div>
            <div className="text-red-400 text-center bg-slate-800/50 border border-red-500/30 rounded-lg p-4">
              Error loading payroll data. Please check the console for details.
            </div>
          </div>
        </div>
      </div>
    );
  }
}
