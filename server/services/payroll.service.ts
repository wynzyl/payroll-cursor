import prisma from '@/prisma/client';
import { ensurePayrollMigrations } from '../utils/migrations';
import type { CreatePayrollDto, UpdatePayrollDto, GenerateWeeklyPayrollsDto, Payroll } from '@/lib/types';

// Helper function to normalize date to Monday of the week
function getWeekStartDate(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

export class PayrollService {
  async getAllPayrolls(): Promise<Payroll[]> {
    await ensurePayrollMigrations();
    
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

    // Fetch employees (exclude soft-deleted employees)
    const employees = await prisma.employee.findMany({
      where: { deletedAt: null },
      select: { id: true, firstName: true, lastName: true, email: true, position: true },
      orderBy: { lastName: 'asc' },
    });
    const employeeMap = new Map(employees.map(emp => [emp.id, emp]));

    return payrollsRaw.map(payroll => ({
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
      employee: employeeMap.get(payroll.employeeId)!,
    }));
  }

  async createPayroll(data: CreatePayrollDto): Promise<Payroll> {
    await ensurePayrollMigrations();

    // Validation
    if (!data.employeeId) throw new Error('Employee is required');
    if (!data.dailyRate || data.dailyRate < 0) throw new Error('Daily rate must be a valid positive number');
    if (!data.daysWorked || data.daysWorked < 0) throw new Error('Days worked must be a valid positive number');
    if (!data.date) throw new Error('Date is required');

    const payrollDate = new Date(data.date);
    if (isNaN(payrollDate.getTime())) throw new Error('Invalid date format');

    // Verify employee exists
    const employee = await prisma.employee.findUnique({
      where: { id: data.employeeId },
      select: { id: true },
    });
    if (!employee) throw new Error('Employee not found');

    // Calculate values
    const basicPay = data.basicPay ?? data.dailyRate * data.daysWorked;
    const commissionPay = data.commissionPay ?? 0;
    const overtimePay = data.overtimePay ?? 0;
    const grossPay = data.grossPay ?? basicPay + commissionPay + overtimePay;
    const cashAdvance = data.cashAdvance ?? 0;
    const sss = data.sss ?? 0;
    const philhealth = data.philhealth ?? 0;
    const loan1 = data.loan1 ?? 0;
    const loan2 = data.loan2 ?? 0;
    const deductions = data.deductions ?? sss + philhealth + loan1 + loan2 + cashAdvance;
    const netPay = data.netPay ?? grossPay - deductions;

    // Validate calculated values
    if (isNaN(basicPay) || isNaN(grossPay) || isNaN(deductions) || isNaN(netPay)) {
      throw new Error('Invalid calculation values');
    }

    try {
      const payroll = await prisma.payroll.create({
        data: {
          employeeId: data.employeeId,
          dailyRate: data.dailyRate,
          daysWorked: data.daysWorked,
          basicPay,
          commissionPay: commissionPay as any,
          overtimePay,
          grossPay,
          cashAdvance,
          sss,
          philhealth,
          loan1,
          loan2,
          deductions,
          netPay,
          date: payrollDate,
        },
        include: {
          employee: {
            select: { id: true, firstName: true, lastName: true, email: true, position: true },
          },
        },
      });

      return {
        ...payroll,
        date: payroll.date.toISOString(),
        createdAt: payroll.createdAt.toISOString(),
        updatedAt: payroll.updatedAt.toISOString(),
      };
    } catch (error: any) {
      if (error?.message?.includes('Unknown argument') || error?.message?.includes('daysWorked') || error?.message?.includes('commissionPay')) {
        // Fallback to raw SQL
        await prisma.$executeRaw`
          INSERT INTO "Payroll" (
            "id", "employeeId", "dailyRate", "daysWorked", "basicPay",
            "commissionPay", "overtimePay", "grossPay", "cashAdvance",
            "sss", "philhealth", "loan1", "loan2", "deductions", "netPay",
            "date", "createdAt", "updatedAt"
          ) VALUES (
            gen_random_uuid(), ${data.employeeId}::uuid, ${data.dailyRate},
            ${data.daysWorked}, ${basicPay}, ${commissionPay}, ${overtimePay},
            ${grossPay}, ${cashAdvance}, ${sss}, ${philhealth}, ${loan1},
            ${loan2}, ${deductions}, ${netPay}, ${payrollDate}, NOW(), NOW()
          )
        `;
        const result = await prisma.$queryRaw<Array<{id: string}>>`SELECT id FROM "Payroll" ORDER BY "createdAt" DESC LIMIT 1`;
        return this.getPayrollById(result[0].id);
      }
      if (error?.message?.includes('foreign key')) {
        throw new Error('Invalid employee ID');
      }
      throw error;
    }
  }

  async getPayrollById(id: string): Promise<Payroll> {
    await ensurePayrollMigrations();
    
    const payrollRaw = await prisma.$queryRaw<Array<{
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
      WHERE p.id = ${id}
    `;

    if (payrollRaw.length === 0) throw new Error('Payroll not found');

    const payroll = payrollRaw[0];
    const employee = await prisma.employee.findUnique({
      where: { id: payroll.employeeId },
      select: { id: true, firstName: true, lastName: true, email: true, position: true },
    });

    if (!employee) throw new Error('Employee not found');

    return {
      ...payroll,
      daysWorked: payroll.daysWorked ?? 0,
      commissionPay: payroll.commissionPay ?? 0,
      date: payroll.date.toISOString(),
      createdAt: payroll.createdAt.toISOString(),
      updatedAt: payroll.updatedAt.toISOString(),
      employee,
    };
  }

  async updatePayroll(id: string, data: UpdatePayrollDto): Promise<Payroll> {
    await ensurePayrollMigrations();

    const currentPayrollRaw = await prisma.$queryRaw<Array<{
      employeeId: string;
      dailyRate: number;
      daysWorked: number | null;
    }>>`
      SELECT "employeeId", "dailyRate", "daysWorked"
      FROM "Payroll"
      WHERE id = ${id}
    `;

    if (currentPayrollRaw.length === 0) throw new Error('Payroll not found');

    const currentPayroll = currentPayrollRaw[0];
    const dailyRate = data.dailyRate ?? currentPayroll.dailyRate;
    const daysWorked = data.daysWorked ?? (currentPayroll.daysWorked ?? 0);
    const basicPay = data.basicPay ?? dailyRate * daysWorked;
    const commissionPay = data.commissionPay ?? 0;
    const overtimePay = data.overtimePay ?? 0;
    const grossPay = data.grossPay ?? basicPay + commissionPay + overtimePay;
    const cashAdvance = data.cashAdvance ?? 0;
    const sss = data.sss ?? 0;
    const philhealth = data.philhealth ?? 0;
    const loan1 = data.loan1 ?? 0;
    const loan2 = data.loan2 ?? 0;
    const deductions = data.deductions ?? sss + philhealth + loan1 + loan2 + cashAdvance;
    const netPay = data.netPay ?? grossPay - deductions;
    const employeeId = data.employeeId ?? currentPayroll.employeeId;

    try {
      await prisma.payroll.update({
        where: { id },
        data: {
          dailyRate,
          daysWorked: daysWorked as any,
          basicPay,
          commissionPay: commissionPay as any,
          overtimePay,
          grossPay,
          cashAdvance,
          sss,
          philhealth,
          loan1,
          loan2,
          deductions,
          netPay,
          date: data.date ? new Date(data.date) : undefined,
          ...(employeeId !== currentPayroll.employeeId ? { employeeId } : {}),
        },
      });
    } catch (error: any) {
      if (error?.message?.includes('Unknown argument') || error?.message?.includes('daysWorked') || error?.message?.includes('commissionPay')) {
        await prisma.$executeRaw`
          UPDATE "Payroll"
          SET 
            "dailyRate" = ${dailyRate},
            "daysWorked" = ${daysWorked},
            "basicPay" = ${basicPay},
            "commissionPay" = ${commissionPay},
            "overtimePay" = ${overtimePay},
            "grossPay" = ${grossPay},
            "cashAdvance" = ${cashAdvance},
            "sss" = ${sss},
            "philhealth" = ${philhealth},
            "loan1" = ${loan1},
            "loan2" = ${loan2},
            "deductions" = ${deductions},
            "netPay" = ${netPay}
            ${data.date ? `, "date" = ${new Date(data.date)}` : ''}
          WHERE id = ${id}
        `;
        if (employeeId !== currentPayroll.employeeId) {
          await prisma.$executeRaw`UPDATE "Payroll" SET "employeeId" = ${employeeId} WHERE id = ${id}`;
        }
      } else {
        throw error;
      }
    }

    return this.getPayrollById(id);
  }

  async deletePayroll(id: string): Promise<void> {
    await prisma.payroll.delete({ where: { id } });
  }

  async generateWeeklyPayrolls(data: GenerateWeeklyPayrollsDto): Promise<void> {
    await ensurePayrollMigrations();

    const payrollDate = new Date(data.weekDate);
    const weekStartDate = getWeekStartDate(payrollDate);

    // Check for duplicate week
    const existingPayrolls = await prisma.payroll.findMany({ select: { date: true } });
    const hasDuplicateWeek = existingPayrolls.some(payroll => {
      const payrollWeekStart = getWeekStartDate(payroll.date);
      return payrollWeekStart.getTime() === weekStartDate.getTime();
    });

    if (hasDuplicateWeek) {
      throw new Error(`Payrolls already exist for the week starting ${weekStartDate.toLocaleDateString()}`);
    }

    const employees = await prisma.employee.findMany({ select: { id: true } });

    const payrollPromises = employees.map(async (employee) => {
      const lastPayrollRaw = await prisma.$queryRaw<Array<{
        dailyRate: number;
        daysWorked: number | null;
        commissionPay: number | null;
        overtimePay: number;
        cashAdvance: number;
        sss: number;
        philhealth: number;
        loan1: number;
        loan2: number;
      }>>`
        SELECT 
          "dailyRate", "daysWorked",
          COALESCE("commissionPay", 0) as "commissionPay",
          "overtimePay", "cashAdvance", "sss", "philhealth", "loan1", "loan2"
        FROM "Payroll"
        WHERE "employeeId" = ${employee.id}
        ORDER BY "date" DESC
        LIMIT 1
      `;

      const lastPayroll = lastPayrollRaw[0];
      const dailyRate = lastPayroll?.dailyRate ?? data.defaultDailyRate;
      const daysWorked = lastPayroll?.daysWorked ?? data.defaultDaysWorked;
      const commissionPay = lastPayroll?.commissionPay ?? data.defaultCommissionPay;
      const overtimePay = lastPayroll?.overtimePay ?? data.defaultOvertimePay;
      const cashAdvance = lastPayroll?.cashAdvance ?? data.defaultCashAdvance;
      const sss = lastPayroll?.sss ?? data.defaultSss;
      const philhealth = lastPayroll?.philhealth ?? data.defaultPhilhealth;
      const loan1 = lastPayroll?.loan1 ?? data.defaultLoan1;
      const loan2 = lastPayroll?.loan2 ?? data.defaultLoan2;

      const basicPay = dailyRate * daysWorked;
      const grossPay = basicPay + commissionPay + overtimePay;
      const deductions = sss + philhealth + loan1 + loan2 + cashAdvance;
      const netPay = grossPay - deductions;

      return prisma.payroll.create({
        data: {
          employeeId: employee.id,
          dailyRate,
          daysWorked,
          basicPay,
          commissionPay: commissionPay as any,
          overtimePay,
          grossPay,
          cashAdvance,
          sss,
          philhealth,
          loan1,
          loan2,
          deductions,
          netPay,
          date: weekStartDate,
        },
      });
    });

    await Promise.all(payrollPromises);
  }
}

export const payrollService = new PayrollService();
