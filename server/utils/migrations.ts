import prisma from '@/prisma/client';

export async function ensurePayrollMigrations() {
  // Rename hoursWorked to daysWorked if it exists
  try {
    await prisma.$executeRaw`
      DO $$ 
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'Payroll' AND column_name = 'hoursWorked'
        ) THEN
          ALTER TABLE "Payroll" RENAME COLUMN "hoursWorked" TO "daysWorked";
        END IF;
      END $$;
    `;
  } catch (error) {
    // Ignore errors - column might already be renamed
  }

  // Add commissionPay column if it doesn't exist
  try {
    await prisma.$executeRaw`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'Payroll' AND column_name = 'commissionPay'
        ) THEN
          ALTER TABLE "Payroll" ADD COLUMN "commissionPay" DOUBLE PRECISION DEFAULT 0;
        END IF;
      END $$;
    `;
  } catch (error) {
    // Ignore errors - column might already exist
  }
}
