import prisma from '../prisma/client';

// Helper function to normalize date to Monday of the week (same as in action_Generate_weekly_payrolls.ts)
function getWeekStartDate(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

async function deleteWeekPayrolls() {
  // Week starting date: January 5, 2026 (Monday)
  const targetWeekStart = new Date('2026-01-05');
  targetWeekStart.setHours(0, 0, 0, 0);
  const normalizedTargetWeekStart = getWeekStartDate(targetWeekStart);

  console.log(`Looking for payrolls in the week starting: ${normalizedTargetWeekStart.toLocaleDateString()}`);

  // Get all payrolls
  const allPayrolls = await prisma.payroll.findMany({
    select: {
      id: true,
      date: true,
      employeeId: true,
    },
  });

  // Find payrolls that belong to the target week
  const payrollsToDelete = allPayrolls.filter(payroll => {
    const payrollWeekStart = getWeekStartDate(payroll.date);
    return payrollWeekStart.getTime() === normalizedTargetWeekStart.getTime();
  });

  if (payrollsToDelete.length === 0) {
    console.log('No payrolls found for the specified week.');
    return;
  }

  console.log(`Found ${payrollsToDelete.length} payroll(s) to delete:`);
  payrollsToDelete.forEach(p => {
    console.log(`  - Payroll ID: ${p.id}, Date: ${p.date.toLocaleDateString()}, Employee ID: ${p.employeeId}`);
  });

  // Delete all payrolls for that week using raw SQL to avoid schema issues
  const payrollIds = payrollsToDelete.map(p => p.id);
  
  if (payrollIds.length > 0) {
    // Use raw SQL to delete all payrolls at once
    const placeholders = payrollIds.map((_, i) => `$${i + 1}`).join(', ');
    await prisma.$executeRawUnsafe(
      `DELETE FROM "Payroll" WHERE id IN (${placeholders})`,
      ...payrollIds
    );
  }

  console.log(`\nSuccessfully deleted ${payrollsToDelete.length} payroll record(s) for the week starting ${normalizedTargetWeekStart.toLocaleDateString()}.`);
}

deleteWeekPayrolls()
  .catch((error) => {
    console.error('Error deleting payrolls:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

