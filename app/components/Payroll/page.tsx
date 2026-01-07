import prisma from '@/prisma/client';
import PayrollClient from './PayrollClient';

export default async function Payroll() {
  try {
    const payrolls = await prisma.payroll.findMany({
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: {
        date: 'desc',
      },
    });

    const employees = await prisma.employee.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
      orderBy: {
        lastName: 'asc',
      },
    });

    // Serialize dates to strings for client component
    const serializedPayrolls = payrolls.map(payroll => ({
      id: payroll.id,
      employeeId: payroll.employeeId,
      dailyRate: payroll.dailyRate,
      hoursWorked: payroll.hoursWorked,
      basicPay: payroll.basicPay,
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
      employee: payroll.employee,
    }));

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8">
          <div className="flex flex-col gap-6">
            <div className="text-center mb-4 pt-4">
              <h1 className='text-4xl text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-500 font-bold mb-2'>Payroll</h1>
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
            <div className="text-center mb-4 pt-4">
              <h1 className='text-4xl text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-500 font-bold mb-2'>Payroll</h1>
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
