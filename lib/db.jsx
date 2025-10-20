const { PrismaClient } = require('@prisma/client');

async function dbConnect() {
  const prisma = new PrismaClient();
  
  try {
    // Test database connection
    await prisma.$connect();
    console.log('✅ Database connection successful!');
    
    // Test if Employee table exists and is accessible
    const employeeCount = await prisma.employee.count();
    console.log(`✅ Employee table accessible. Current count: ${employeeCount}`);
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

module.exports = dbConnect;
