import prisma from '../prisma/client';

// Helper function to normalize date to Monday of the week
function getWeekStartDate(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

async function checkPayrollDates() {
  const payrolls = await prisma.$queryRaw<Array<{
    id: string;
    date: Date;
    employeeId: string;
  }>>`
    SELECT id, date, "employeeId"
    FROM "Payroll"
    ORDER BY date DESC
  `;

  console.log(`Found ${payrolls.length} payroll records:\n`);

  payrolls.forEach(payroll => {
    const date = new Date(payroll.date);
    const weekStart = getWeekStartDate(date);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    
    console.log(`Payroll ID: ${payroll.id}`);
    console.log(`  Date: ${date.toLocaleDateString()} (${date.toISOString()})`);
    console.log(`  Week Start: ${weekStart.toLocaleDateString()} (${weekStart.toISOString()})`);
    console.log(`  Week End: ${weekEnd.toLocaleDateString()}`);
    console.log(`  Week Range: ${weekStart.toLocaleDateString()} - ${weekEnd.toLocaleDateString()}`);
    console.log('');
  });

  // Check specifically for dates around 12/29/25 - 1/4/2026
  const targetStart = new Date('2025-12-29');
  targetStart.setHours(0, 0, 0, 0);
  const targetEnd = new Date('2026-01-04');
  targetEnd.setHours(23, 59, 59, 999);

  console.log('\nLooking for payrolls in the range 12/29/2025 - 1/4/2026:');
  const targetPayrolls = payrolls.filter(p => {
    const date = new Date(p.date);
    return date >= targetStart && date <= targetEnd;
  });

  if (targetPayrolls.length === 0) {
    console.log('No payrolls found in that date range.');
  } else {
    console.log(`Found ${targetPayrolls.length} payroll(s):`);
    targetPayrolls.forEach(p => {
      const date = new Date(p.date);
      const weekStart = getWeekStartDate(date);
      console.log(`  - Date: ${date.toLocaleDateString()}, Week Start: ${weekStart.toLocaleDateString()}`);
    });
  }
}

checkPayrollDates()
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

