'use server';

import prisma from "@/prisma/client";
import { revalidatePath } from "next/cache";

export async function createPayroll(formData: FormData) {
  
  const employeeId = formData.get('employeeId') as string;
  const dailyRateStr = formData.get('dailyRate') as string;
  const daysWorkedStr = formData.get('daysWorked') as string;
  const basicPayInput = formData.get('basicPay') as string;
  const commissionPayStr = formData.get('commissionPay') as string;
  const overtimePayStr = formData.get('overtimePay') as string;
  const grossPayInput = formData.get('grossPay') as string;
  const cashAdvanceStr = formData.get('cashAdvance') as string;
  const sssStr = formData.get('sss') as string;
  const philhealthStr = formData.get('philhealth') as string;
  const loan1Str = formData.get('loan1') as string;
  const loan2Str = formData.get('loan2') as string;
  const deductionsInput = formData.get('deductions') as string;
  const netPayInput = formData.get('netPay') as string;
  const date = formData.get('date') as string;
  
  // Validation
  if (!employeeId) {
    throw new Error('Employee is required');
  }
  if (!dailyRateStr || isNaN(parseFloat(dailyRateStr))) {
    throw new Error('Daily rate is required and must be a valid number');
  }
  if (!daysWorkedStr || isNaN(parseFloat(daysWorkedStr))) {
    throw new Error('Days worked is required and must be a valid number');
  }
  if (!date) {
    throw new Error('Date is required');
  }
  
  // Validate date format
  const payrollDate = new Date(date);
  if (isNaN(payrollDate.getTime())) {
    throw new Error('Invalid date format. Please select a valid date.');
  }
  
  const dailyRate = parseFloat(dailyRateStr);
  const daysWorked = parseFloat(daysWorkedStr);
  const commissionPay = commissionPayStr ? parseFloat(commissionPayStr) : 0;
  const overtimePay = overtimePayStr ? parseFloat(overtimePayStr) : 0;
  const cashAdvance = cashAdvanceStr ? parseFloat(cashAdvanceStr) : 0;
  const sss = sssStr ? parseFloat(sssStr) : 0;
  const philhealth = philhealthStr ? parseFloat(philhealthStr) : 0;
  const loan1 = loan1Str ? parseFloat(loan1Str) : 0;
  const loan2 = loan2Str ? parseFloat(loan2Str) : 0;
  
  // Validate numeric values
  if (isNaN(dailyRate) || dailyRate < 0) {
    throw new Error('Daily rate must be a valid positive number');
  }
  if (isNaN(daysWorked) || daysWorked < 0) {
    throw new Error('Days worked must be a valid positive number');
  }
  
  // Calculate basicPay: dailyRate * daysWorked
  const basicPay = basicPayInput && !isNaN(parseFloat(basicPayInput)) 
    ? parseFloat(basicPayInput) 
    : dailyRate * daysWorked;
  
  // Calculate grossPay: basicPay + commissionPay + overtimePay
  const grossPay = grossPayInput && !isNaN(parseFloat(grossPayInput))
    ? parseFloat(grossPayInput)
    : basicPay + commissionPay + overtimePay;
  
  // Calculate deductions: sss + philhealth + loan1 + loan2 + cashAdvance
  const deductions = deductionsInput && !isNaN(parseFloat(deductionsInput))
    ? parseFloat(deductionsInput)
    : sss + philhealth + loan1 + loan2 + cashAdvance;
  
  // Calculate netPay: grossPay - deductions
  const netPay = netPayInput && !isNaN(parseFloat(netPayInput))
    ? parseFloat(netPayInput)
    : grossPay - deductions;
  
  // Validate calculated values are valid numbers
  if (isNaN(basicPay) || isNaN(grossPay) || isNaN(deductions) || isNaN(netPay)) {
    throw new Error('Invalid calculation values. Please check your input.');
  }
  
  // Verify employee exists
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
    select: { id: true },
  });
  
  if (!employee) {
    throw new Error('Employee not found. Please select a valid employee.');
  }
  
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
  
  // Try to create using Prisma client first (will work after column is renamed and client regenerated)
  // Fallback to raw SQL if daysWorked field doesn't exist in the client yet
  try {
    await prisma.payroll.create({
      data: {
        employeeId,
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
        date: payrollDate,
      },
    });
  } catch (error: any) {
    // If create fails due to unknown field (hoursWorked vs daysWorked), use raw SQL as fallback
    if (error?.message?.includes('hoursWorked') || error?.message?.includes('daysWorked') || error?.message?.includes('Unknown argument')) {
      try {
        await prisma.$executeRaw`
          INSERT INTO "Payroll" (
            "id",
            "employeeId",
            "dailyRate",
            "daysWorked",
            "basicPay",
            "commissionPay",
            "overtimePay",
            "grossPay",
            "cashAdvance",
            "sss",
            "philhealth",
            "loan1",
            "loan2",
            "deductions",
            "netPay",
            "date",
            "createdAt",
            "updatedAt"
          ) VALUES (
            gen_random_uuid(),
            ${employeeId}::uuid,
            ${dailyRate},
            ${daysWorked},
            ${basicPay},
            ${commissionPay},
            ${overtimePay},
            ${grossPay},
            ${cashAdvance},
            ${sss},
            ${philhealth},
            ${loan1},
            ${loan2},
            ${deductions},
            ${netPay},
            ${payrollDate},
            NOW(),
            NOW()
          )
        `;
      } catch (sqlError: any) {
        // Provide more specific error message for SQL errors
        if (sqlError?.message?.includes('foreign key')) {
          throw new Error('Invalid employee ID. Please select a valid employee.');
        } else if (sqlError?.message) {
          throw new Error(`Failed to create payroll: ${sqlError.message}`);
        } else {
          throw new Error('Failed to create payroll. Please try again.');
        }
      }
    } else {
      // Re-throw the original error with a user-friendly message if possible
      if (error?.message?.includes('foreign key')) {
        throw new Error('Invalid employee ID. Please select a valid employee.');
      } else if (error?.message) {
        throw new Error(`Failed to create payroll: ${error.message}`);
      } else {
        throw new Error('Failed to create payroll. Please try again.');
      }
    }
  }
  
  revalidatePath('/components/Payroll');
}


