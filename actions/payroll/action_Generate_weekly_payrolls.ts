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
  const defaultHoursWorked = parseFloat(formData.get('defaultHoursWorked') as string) || 0;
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
    // Find the most recent payroll for this employee
    const lastPayroll = await prisma.payroll.findFirst({
      where: { employeeId: employee.id },
      orderBy: { date: 'desc' },
      select: {
        dailyRate: true,
        hoursWorked: true,
        overtimePay: true,
        cashAdvance: true,
        sss: true,
        philhealth: true,
        loan1: true,
        loan2: true,
      },
    });
    
    // Use previous payroll data if available, otherwise use form defaults
    const dailyRate = lastPayroll ? lastPayroll.dailyRate : defaultDailyRate;
    const hoursWorked = lastPayroll ? lastPayroll.hoursWorked : defaultHoursWorked;
    const overtimePay = lastPayroll ? lastPayroll.overtimePay : defaultOvertimePay;
    const cashAdvance = lastPayroll ? lastPayroll.cashAdvance : defaultCashAdvance;
    const sss = lastPayroll ? lastPayroll.sss : defaultSss;
    const philhealth = lastPayroll ? lastPayroll.philhealth : defaultPhilhealth;
    const loan1 = lastPayroll ? lastPayroll.loan1 : defaultLoan1;
    const loan2 = lastPayroll ? lastPayroll.loan2 : defaultLoan2;
    
    // Calculate computed fields
    const basicPay = dailyRate * hoursWorked;
    const grossPay = basicPay + overtimePay;
    const deductions = sss + philhealth + loan1 + loan2 + cashAdvance;
    const netPay = grossPay - deductions;
    
    return prisma.payroll.create({
      data: {
        employeeId: employee.id,
        dailyRate,
        hoursWorked,
        basicPay,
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


