import prisma from "@/prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updateEmployee(id: string, formData: FormData) {
    // 'use server';
    
    const firstName = formData.get('firstName') as string;
    const lastName = formData.get('lastName') as string;
    const email = formData.get('email') as string | null;
    const position = formData.get('position') as string;
  
    await prisma.employee.update({
      where: { id },
      data: {
        firstName,
        lastName,
        email: email || null,
        position,
      },
    });
  
    revalidatePath(`/components/Employees/${id}`);
    redirect(`/components/Employees`);
}