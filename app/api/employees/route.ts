import { NextRequest, NextResponse } from 'next/server';
import { employeeService } from '@/server/services/employee.service';
import { revalidatePath } from 'next/cache';
import type { CreateEmployeeDto } from '@/lib/types';

export async function GET() {
  try {
    const employees = await employeeService.getAllEmployees();
    return NextResponse.json(employees);
  } catch (error) {
    console.error('Error fetching employees:', error);
    return NextResponse.json(
      { error: 'Failed to fetch employees' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const employeeData: CreateEmployeeDto = {
      firstName: body.firstName?.trim(),
      lastName: body.lastName?.trim(),
      email: body.email?.trim() || null,
      position: body.position?.trim(),
    };

    const employee = await employeeService.createEmployee(employeeData);
    revalidatePath('/components/Employees');

    return NextResponse.json(employee, { status: 201 });
  } catch (error: any) {
    console.error('Error creating employee:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create employee' },
      { status: 400 }
    );
  }
}
