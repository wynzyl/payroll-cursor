'use server';

import prisma from "@/prisma/client";
import { revalidatePath } from "next/cache";

export async function updatePayroll(id: string, formData: FormData) {
  
  const employeeId = formData.get('employeeId') as string;
  const dailyRate = parseFloat(formData.get('dailyRate') as string);
  const hoursWorked = parseFloat(formData.get('hoursWorked') as string);
  const basicPayInput = formData.get('basicPay') as string;
  const overtimePay = parseFloat(formData.get('overtimePay') as string) || 0;
  const grossPayInput = formData.get('grossPay') as string;
  const cashAdvance = parseFloat(formData.get('cashAdvance') as string) || 0;
  const sss = parseFloat(formData.get('sss') as string) || 0;
  const philhealth = parseFloat(formData.get('philhealth') as string) || 0;
  const loan1 = parseFloat(formData.get('loan1') as string) || 0;
  const loan2 = parseFloat(formData.get('loan2') as string) || 0;
  const deductionsInput = formData.get('deductions') as string;
  const netPayInput = formData.get('netPay') as string;
  const date = formData.get('date') as string;
  
  // Calculate basicPay: dailyRate * hoursWorked
  const basicPay = basicPayInput ? parseFloat(basicPayInput) : dailyRate * hoursWorked;
  
  // Calculate grossPay: basicPay + overtimePay
  const grossPay = grossPayInput ? parseFloat(grossPayInput) : basicPay + overtimePay;
  
  // Calculate deductions: sss + philhealth + loan1 + loan2 + cashAdvance
  const deductions = deductionsInput ? parseFloat(deductionsInput) : sss + philhealth + loan1 + loan2 + cashAdvance;
  
  // Calculate netPay: grossPay - deductions
  const netPay = netPayInput ? parseFloat(netPayInput) : grossPay - deductions;
  
  // Get current payroll to check if employeeId changed
  const currentPayroll = await prisma.payroll.findUnique({
    where: { id },
    select: { employeeId: true },
  });
  
  // Update all fields except employeeId first
  await prisma.payroll.update({
    where: { id },
    data: {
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
      date: date ? new Date(date) : new Date(),
    },
  });
  
  // Update employeeId separately if it changed using raw SQL (workaround for Prisma client issue)
  if (!currentPayroll || currentPayroll.employeeId !== employeeId) {
    await prisma.$executeRaw`
      UPDATE "Payroll" 
      SET "employeeId" = ${employeeId} 
      WHERE id = ${id}
    `;
  }
  
  revalidatePath('/components/Payroll');
}


