import { PrismaClient } from '@/app/generated/prisma'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Sample employee data
  const employees = [
    {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@company.com',
      position: 'Software Engineer',
    },
    {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@company.com',
      position: 'Product Manager',
    },
    {
      firstName: 'Michael',
      lastName: 'Johnson',
      email: 'michael.johnson@company.com',
      position: 'Senior Developer',
    },
    {
      firstName: 'Emily',
      lastName: 'Williams',
      email: 'emily.williams@company.com',
      position: 'HR Manager',
    },
    {
      firstName: 'David',
      lastName: 'Brown',
      email: 'david.brown@company.com',
      position: 'DevOps Engineer',
    },
    {
      firstName: 'Sarah',
      lastName: 'Davis',
      email: 'sarah.davis@company.com',
      position: 'UX Designer',
    },
    {
      firstName: 'Robert',
      lastName: 'Miller',
      email: 'robert.miller@company.com',
      position: 'QA Engineer',
    },
    {
      firstName: 'Lisa',
      lastName: 'Wilson',
      email: 'lisa.wilson@company.com',
      position: 'Marketing Manager',
    },
    {
      firstName: 'James',
      lastName: 'Moore',
      email: 'james.moore@company.com',
      position: 'Backend Developer',
    },
    {
      firstName: 'Maria',
      lastName: 'Taylor',
      email: 'maria.taylor@company.com',
      position: 'Frontend Developer',
    },
  ]

  // Clear existing data (optional - uncomment if you want to reset)
  // await prisma.employee.deleteMany()

  // Create employees
  for (const employee of employees) {
    await prisma.employee.upsert({
      where: { email: employee.email },
      update: {},
      create: employee,
    })
  }

  console.log(`Seeded ${employees.length} employees`)
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

