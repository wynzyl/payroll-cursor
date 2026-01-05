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
      ...payroll,
      date: payroll.date.toISOString(),
      createdAt: payroll.createdAt.toISOString(),
      updatedAt: payroll.updatedAt.toISOString(),
    }));

    return (
      <div className="flex flex-col gap-4 p-10 mt-10">
        <div className='text-3xl text-blue-500 font-bold text-center'>Payroll</div>
        <PayrollClient initialPayrolls={serializedPayrolls} employees={employees} />
      </div>
    );
  } catch (error) {
    console.error('Error loading payrolls:', error);
    return (
      <div className="flex flex-col gap-4 p-10 mt-10">
        <div className='text-3xl text-blue-500 font-bold text-center'>Payroll</div>
        <div className="text-red-500 text-center">
          Error loading payroll data. Please check the console for details.
        </div>
      </div>
    );
  }
}
