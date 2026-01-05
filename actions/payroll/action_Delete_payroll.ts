'use server';

import prisma from "@/prisma/client";
import { revalidatePath } from "next/cache";

export async function deletePayroll(id: string) {
  
  await prisma.payroll.delete({
    where: { id },
  });
  
  revalidatePath('/components/Payroll');
}


