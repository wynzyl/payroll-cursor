'use server';

import prisma from "@/prisma/client";
import { revalidatePath } from "next/cache";

// Helper function to normalize date to Monday of the week
function getWeekStartDate(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

export async function generateWeeklyPayrolls(formData: FormData) {
  const weekDate = formData.get('weekDate') as string;
  const defaultDailyRate = parseFloat(formData.get('defaultDailyRate') as string) || 0;
  const defaultDaysWorked = parseFloat(formData.get('defaultDaysWorked') as string) || 0;
  const defaultCommissionPay = parseFloat(formData.get('defaultCommissionPay') as string) || 0;
  const defaultOvertimePay = parseFloat(formData.get('defaultOvertimePay') as string) || 0;
  const defaultCashAdvance = parseFloat(formData.get('defaultCashAdvance') as string) || 0;
  const defaultSss = parseFloat(formData.get('defaultSss') as string) || 0;
  const defaultPhilhealth = parseFloat(formData.get('defaultPhilhealth') as string) || 0;
  const defaultLoan1 = parseFloat(formData.get('defaultLoan1') as string) || 0;
  const defaultLoan2 = parseFloat(formData.get('defaultLoan2') as string) || 0;
  
  const payrollDate = weekDate ? new Date(weekDate) : new Date();
  const weekStartDate = getWeekStartDate(payrollDate);
  
  // Check if payrolls already exist for this week (normalize all existing payroll dates to week start)
  const existingPayrolls = await prisma.payroll.findMany({
    select: { date: true },
  });
  
  // Check if any existing payroll falls in the same week
  const hasDuplicateWeek = existingPayrolls.some(payroll => {
    const payrollWeekStart = getWeekStartDate(payroll.date);
    return payrollWeekStart.getTime() === weekStartDate.getTime();
  });
  
  if (hasDuplicateWeek) {
    throw new Error(`Payrolls already exist for the week starting ${weekStartDate.toLocaleDateString()}. Please select a different week.`);
  }
  
  // Get all employees
  const employees = await prisma.employee.findMany({
    select: { id: true },
  });
  
  // For each employee, get their most recent payroll to use as defaults
  const payrollPromises = employees.map(async (employee) => {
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

    // Find the most recent payroll for this employee
    // Column should be renamed to daysWorked by now (migration runs in create/update actions)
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
        "dailyRate",
        "daysWorked",
        COALESCE("commissionPay", 0) as "commissionPay",
        "overtimePay",
        "cashAdvance",
        "sss",
        "philhealth",
        "loan1",
        "loan2"
      FROM "Payroll"
      WHERE "employeeId" = ${employee.id}
      ORDER BY "date" DESC
      LIMIT 1
    `;
    
    const lastPayroll = lastPayrollRaw[0];
    
    // Use previous payroll data if available, otherwise use form defaults
    const dailyRate = lastPayroll ? lastPayroll.dailyRate : defaultDailyRate;
    const daysWorked = lastPayroll ? (lastPayroll.daysWorked ?? defaultDaysWorked) : defaultDaysWorked;
    const commissionPay = lastPayroll ? (lastPayroll.commissionPay ?? defaultCommissionPay) : defaultCommissionPay;
    const overtimePay = lastPayroll ? lastPayroll.overtimePay : defaultOvertimePay;
    const cashAdvance = lastPayroll ? lastPayroll.cashAdvance : defaultCashAdvance;
    const sss = lastPayroll ? lastPayroll.sss : defaultSss;
    const philhealth = lastPayroll ? lastPayroll.philhealth : defaultPhilhealth;
    const loan1 = lastPayroll ? lastPayroll.loan1 : defaultLoan1;
    const loan2 = lastPayroll ? lastPayroll.loan2 : defaultLoan2;
    
    // Calculate computed fields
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
        commissionPay: commissionPay as any, // Type assertion to bypass TypeScript check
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
  
  revalidatePath('/components/Payroll');
}


