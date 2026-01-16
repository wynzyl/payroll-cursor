import prisma from '@/prisma/client';
import type { Employee, UpdateEmployeeDto } from '@/lib/types';

export class EmployeeService {
  async getAllEmployees(): Promise<Employee[]> {
    return prisma.employee.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        position: true,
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
        createdAt: true,
        updatedAt: true,
      },
    });
  }
}

export const employeeService = new EmployeeService();
