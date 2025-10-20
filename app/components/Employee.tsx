import { PrismaClient, Employee } from '@prisma/client';

async function getEmployee(id: string): Promise<Employee | null> {
  const prisma = new PrismaClient();
  try {
    const employee = await prisma.employee.findUnique({
      where: {
        id: id
      }
    });
    return employee;
  } catch (error) {
    console.error('Error fetching employee:', error);
    return null;
  } finally {
    await prisma.$disconnect();
  }
}

export default getEmployee;
