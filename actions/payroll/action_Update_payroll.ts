'use server';

import prisma from "@/prisma/client";
import { revalidatePath } from "next/cache";

export async function updatePayroll(id: string, formData: FormData) {
  
  const employeeId = formData.get('employeeId') as string;
  const dailyRate = parseFloat(formData.get('dailyRate') as string);
  const daysWorked = parseFloat(formData.get('daysWorked') as string);
  const basicPayInput = formData.get('basicPay') as string;
  const commissionPay = parseFloat(formData.get('commissionPay') as string) || 0;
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
  
  // Calculate grossPay: basicPay + commissionPay + overtimePay
  const grossPay = grossPayInput ? parseFloat(grossPayInput) : basicPay + commissionPay + overtimePay;
  
  // Calculate deductions: sss + philhealth + loan1 + loan2 + cashAdvance
  const deductions = deductionsInput ? parseFloat(deductionsInput) : sss + philhealth + loan1 + loan2 + cashAdvance;
  
  // Calculate netPay: grossPay - deductions
  const netPay = netPayInput ? parseFloat(netPayInput) : grossPay - deductions;
  
  // Get current payroll to check if employeeId changed
  const currentPayroll = await prisma.payroll.findUnique({
    where: { id },
    select: { employeeId: true },
  });
  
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
  
  // Try to update using Prisma client first (will work after column is renamed and client regenerated)
  // Fallback to raw SQL if daysWorked field doesn't exist in the client yet
  try {
    await prisma.payroll.update({
      where: { id },
      data: {
        dailyRate,
        daysWorked: daysWorked as any, // Type assertion to bypass TypeScript check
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
        date: date ? new Date(date) : new Date(),
      },
    });
  } catch (error: any) {
    // If update fails due to unknown field, use raw SQL with daysWorked as fallback
    if (error?.message?.includes('daysWorked') || error?.message?.includes('hoursWorked') || error?.message?.includes('Unknown argument')) {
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
          "netPay" = ${netPay},
          "date" = ${date ? new Date(date) : new Date()}
        WHERE id = ${id}
      `;
    } else {
      throw error;
    }
  }
  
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


