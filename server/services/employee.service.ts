import prisma from '@/prisma/client';
import type { Employee, UpdateEmployeeDto, CreateEmployeeDto } from '@/lib/types';

export class EmployeeService {
  async getAllEmployees(): Promise<Employee[]> {
    return prisma.employee.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        position: true,
        deletedAt: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: [
        { lastName: 'asc' },
        { firstName: 'asc' },
      ],
    });
  }

  async getEmployeeById(id: string): Promise<Employee | null> {
    return prisma.employee.findUnique({
      where: { id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        position: true,
        deletedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updateEmployee(id: string, data: UpdateEmployeeDto): Promise<Employee> {
    return prisma.employee.update({
      where: { id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email || null,
        position: data.position,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        position: true,
        deletedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async createEmployee(data: CreateEmployeeDto): Promise<Employee> {
    // Validation
    if (!data.firstName?.trim()) throw new Error('First name is required');
    if (!data.lastName?.trim()) throw new Error('Last name is required');
    if (!data.position?.trim()) throw new Error('Position is required');

    // Check email uniqueness if provided
    if (data.email?.trim()) {
      const existing = await prisma.employee.findUnique({
        where: { email: data.email.trim() }
      });
      if (existing) throw new Error('An employee with this email already exists');
    }

    return prisma.employee.create({
      data: {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        email: data.email?.trim() || null,
        position: data.position.trim(),
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        position: true,
        deletedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async softDeleteEmployee(id: string): Promise<void> {
    // Check if employee exists and not already deleted
    const employee = await prisma.employee.findUnique({
      where: { id },
      select: { id: true, deletedAt: true }
    });

    if (!employee) throw new Error('Employee not found');
    if (employee.deletedAt) throw new Error('Employee is already deleted');

    // Check for payroll records (business rule: preserve audit trail)
    const payrollCount = await prisma.payroll.count({
      where: { employeeId: id }
    });

    if (payrollCount > 0) {
      throw new Error(
        `Cannot delete employee with ${payrollCount} payroll record(s). ` +
        'Payroll history must be preserved for audit purposes.'
      );
    }

    // Perform soft delete
    await prisma.employee.update({
      where: { id },
      data: { deletedAt: new Date() }
    });
  }
}

export const employeeService = new EmployeeService();
