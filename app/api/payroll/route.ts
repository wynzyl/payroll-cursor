import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { payrollService } from '@/server/services/payroll.service';
import type { CreatePayrollDto, GenerateWeeklyPayrollsDto } from '@/lib/types';

export async function GET() {
  try {
    const payrolls = await payrollService.getAllPayrolls();
    return NextResponse.json(payrolls);
  } catch (error) {
    console.error('Error fetching payrolls:', error);
    return NextResponse.json(
      { error: 'Failed to fetch payrolls' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Check if it's a weekly generation request
    if (body.weekDate) {
      const weeklyData: GenerateWeeklyPayrollsDto = {
        weekDate: body.weekDate,
        defaultDailyRate: body.defaultDailyRate ?? 0,
        defaultDaysWorked: body.defaultDaysWorked ?? 0,
        defaultCommissionPay: body.defaultCommissionPay ?? 0,
        defaultOvertimePay: body.defaultOvertimePay ?? 0,
        defaultCashAdvance: body.defaultCashAdvance ?? 0,
        defaultSss: body.defaultSss ?? 0,
        defaultPhilhealth: body.defaultPhilhealth ?? 0,
        defaultLoan1: body.defaultLoan1 ?? 0,
        defaultLoan2: body.defaultLoan2 ?? 0,
      };
      await payrollService.generateWeeklyPayrolls(weeklyData);
      
      // Revalidate the payroll pages to ensure fresh data
      revalidatePath('/components/Payroll');
      
      return NextResponse.json({ success: true });
    }

    // Regular payroll creation
    const payrollData: CreatePayrollDto = {
      employeeId: body.employeeId,
      dailyRate: parseFloat(body.dailyRate),
      daysWorked: parseFloat(body.daysWorked),
      basicPay: body.basicPay ? parseFloat(body.basicPay) : undefined,
      commissionPay: body.commissionPay ? parseFloat(body.commissionPay) : undefined,
      overtimePay: body.overtimePay ? parseFloat(body.overtimePay) : undefined,
      grossPay: body.grossPay ? parseFloat(body.grossPay) : undefined,
      cashAdvance: body.cashAdvance ? parseFloat(body.cashAdvance) : undefined,
      sss: body.sss ? parseFloat(body.sss) : undefined,
      philhealth: body.philhealth ? parseFloat(body.philhealth) : undefined,
      loan1: body.loan1 ? parseFloat(body.loan1) : undefined,
      loan2: body.loan2 ? parseFloat(body.loan2) : undefined,
      deductions: body.deductions ? parseFloat(body.deductions) : undefined,
      netPay: body.netPay ? parseFloat(body.netPay) : undefined,
      date: body.date,
    };

    const payroll = await payrollService.createPayroll(payrollData);
    
    // Revalidate the payroll pages to ensure fresh data
    revalidatePath('/components/Payroll');
    
    return NextResponse.json(payroll, { status: 201 });
  } catch (error: any) {
    console.error('Error creating payroll:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create payroll' },
      { status: 400 }
    );
  }
}
