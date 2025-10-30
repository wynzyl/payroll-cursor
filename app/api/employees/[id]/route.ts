import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
 

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { firstName, lastName, email, position, dailyRate } = body ?? {};

    if (!firstName || !lastName || !position || dailyRate === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const updatedEmployee = await prisma.employee.update({
      where: { id },
      data: {
        firstName,
        lastName,
        email: email || null,
        position,
        dailyRate: parseFloat(dailyRate.toString()),
      },
    });

    return NextResponse.json({
      message: 'Employee updated successfully',
      employee: updatedEmployee,
    });

  } catch (error) {
    console.error('Error updating employee:', error);
    return NextResponse.json(
      { error: 'Failed to update employee' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    await prisma.employee.delete({
      where: { id },
    });

    return NextResponse.json({
      message: 'Employee deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting employee:', error);
    return NextResponse.json(
      { error: 'Failed to delete employee' },
      { status: 500 }
    );
  }
}

