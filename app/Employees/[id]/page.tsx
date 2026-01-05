import { updateEmployee } from '@/actions/employee/action_Update_employee';
import prisma from '@/prisma/client';

export default async function EmployeePage({params}: {params: Promise<{id: string}>}) {
  const  {id}  = await params;
  const employee = await prisma.employee.findUnique({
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
  })

  console.log("employee", employee)
  
  async function updateEmployeeWithId(formData: FormData) {
    'use server';
    return updateEmployee(id, formData);
  }

  return (
    
     
      <div className="flex flex-col gap-4 min-h-screen py-10">
       <h2 className='flex ml-10 mt-10 py-5 text-2xl font-bold text-blue-500'>Employee Details</h2>
       <form action={updateEmployeeWithId} className='flex flex-col gap-4 max-h-60 max-w-2xl px-5 mx-5 bg-white p-6 rounded-lg'>
         
         <div >
        
         <div className='flex justify-center flex-col  py-2'>
           <label className='text-sm font-medium text-blue-500'>First Name</label>
           <input 
             type="text"
             name="firstName"
             defaultValue={employee?.firstName}
             className=' border border-blue-500 rounded px-3 py-2'
           />
         </div>

         <div className='flex flex-col gap-2 py-2'>
           <label className='text-sm font-medium text-blue-500'>Last Name</label>
           <input
             type="text" 
             name="lastName"
             defaultValue={employee?.lastName}
             className='border border-blue-500 rounded px-3 py-2'
           />
         </div>

         <div className='flex flex-col gap-2 py-2'>
           <label className='text-sm font-medium text-blue-500'>Email</label>
           <input
             type="email"
             name="email" 
             defaultValue={employee?.email || ''}
             className=' border border-blue-500 rounded px-3 py-2'
           />
         </div>

         <div className='flex flex-col gap-2 py-2'>
           <label className='text-sm font-medium text-blue-500'>Position</label>
           <input
             type="text"
             name="position"
             defaultValue={employee?.position}
             className=' border border-blue-500 rounded px-3 py-2'
           />
         </div>
         </div>
                  
         <button 
           type="submit"
           className='bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-700 mt-4'
         >
           Update Employee
         </button>
        
               </form>
      </div>
   
  );
} 
