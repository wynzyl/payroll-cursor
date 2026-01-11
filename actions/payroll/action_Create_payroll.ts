'use server';

import prisma from "@/prisma/client";
import { revalidatePath } from "next/cache";

export async function createPayroll(formData: FormData) {
  
  const employeeId = formData.get('employeeId') as string;
  const dailyRate = parseFloat(formData.get('dailyRate') as string);
  const daysWorked = parseFloat(formData.get('daysWorked') as string);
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
  
  // Calculate basicPay: dailyRate * daysWorked
  const basicPay = basicPayInput ? parseFloat(basicPayInput) : dailyRate * daysWorked;
  
  // Calculate grossPay: basicPay + overtimePay
  const grossPay = grossPayInput ? parseFloat(grossPayInput) : basicPay + overtimePay;
  
  // Calculate deductions: sss + philhealth + loan1 + loan2 + cashAdvance
  const deductions = deductionsInput ? parseFloat(deductionsInput) : sss + philhealth + loan1 + loan2 + cashAdvance;
  
  // Calculate netPay: grossPay - deductions
  const netPay = netPayInput ? parseFloat(netPayInput) : grossPay - deductions;
  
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
  
  await prisma.payroll.create({
    data: {
      employeeId,
      dailyRate,
      daysWorked,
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
  
  revalidatePath('/components/Payroll');
}


