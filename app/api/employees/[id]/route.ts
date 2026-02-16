import { NextRequest, NextResponse } from 'next/server';
import { employeeService } from '@/server/services/employee.service';
import { revalidatePath } from 'next/cache';
import type { UpdateEmployeeDto } from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const employee = await employeeService.getEmployeeById(id);
    if (!employee) {
      return NextResponse.json(
        { error: 'Employee not found' },
        { status: 404 }
      );
    }
    return NextResponse.json(employee);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch employee' },
      { status: 500 }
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

    const updateData: UpdateEmployeeDto = {
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      position: body.position,
    };

    const employee = await employeeService.updateEmployee(id, updateData);
    return NextResponse.json(employee);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to update employee' },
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
    await employeeService.softDeleteEmployee(id);
    revalidatePath('/components/Employees');
    revalidatePath(`/components/Employees/${id}`);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error deleting employee:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete employee' },
      { status: 400 }
    );
  }
}
