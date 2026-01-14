import { NextResponse } from 'next/server';
import { employeeService } from '@/server/services/employee.service';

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
