import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { payrollService } from '@/server/services/payroll.service';
import type { UpdatePayrollDto } from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const payroll = await payrollService.getPayrollById(id);
    return NextResponse.json(payroll);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Payroll not found' },
      { status: 404 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const updateData: UpdatePayrollDto = {
      employeeId: body.employeeId,
      dailyRate: body.dailyRate ? parseFloat(body.dailyRate) : undefined,
      daysWorked: body.daysWorked ? parseFloat(body.daysWorked) : undefined,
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

    const payroll = await payrollService.updatePayroll(id, updateData);
    
    // Revalidate the payroll pages to ensure fresh data
    revalidatePath('/components/Payroll');
    
    return NextResponse.json(payroll);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to update payroll' },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await payrollService.deletePayroll(id);
    
    // Revalidate the payroll pages to ensure fresh data
    revalidatePath('/components/Payroll');
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to delete payroll' },
      { status: 400 }
    );
  }
}
