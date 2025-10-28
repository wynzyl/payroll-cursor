import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import UpdateEmployee  from '@/app/components/UpdateEmployee';
import DeleteEmployee from '@/app/components/DeleteEmployee';
import AddEmployee from '@/app/components/AddEmployee';

export default async function EmployeePage({params}: {params: Promise<{id: string}>}) {
  const { id } = await params;
  const employee = await prisma.employee.findUnique({
    where: { id }
  })

  console.log("employee", employee)
 

  return (
    <main>
     
      <div className="flex flex-col gap-4 min-h-screen bg-gray-900">
       <h2 className='text-2xl font-bold p-5 '>Employee Details</h2>
       <form className='flex flex-col gap-4 max-h-60 max-w-2xl px-5 '>
         <div className='flex flex-col gap-2'>
           <label className='text-sm font-medium text-gray-100'>First Name</label>
           <input 
             type="text"
             name="firstName"
             defaultValue={employee?.firstName}
             className='bg-gray-800 border border-gray-600 rounded px-3 py-2'
           />
         </div>

         <div className='flex flex-col gap-2'>
           <label className='text-sm font-medium text-gray-100'>Last Name</label>
           <input
             type="text" 
             name="lastName"
             defaultValue={employee?.lastName}
             className='bg-gray-800 border border-gray-600 rounded px-3 py-2'
           />
         </div>

         <div className='flex flex-col gap-2'>
           <label className='text-sm font-medium text-gray-100'>Email</label>
           <input
             type="email"
             name="email" 
             defaultValue={employee?.email || ''}
             className='bg-gray-800 border border-gray-600 rounded px-3 py-2'
           />
         </div>

         <div className='flex flex-col gap-2'>
           <label className='text-sm font-medium text-gray-100'>Position</label>
           <input
             type="text"
             name="position"
             defaultValue={employee?.position}
             className='bg-gray-800 border border-gray-600 rounded px-3 py-2'
           />
         </div>

         <div className='flex flex-col gap-2'>
           <label className='text-sm font-medium text-gray-100'>Daily Rate</label>
           <input
             type="number"
             name="dailyRate"
             defaultValue={employee?.dailyRate}
             className='bg-gray-800 border border-gray-600 rounded px-3 py-2'
           />
         </div>
         
         <UpdateEmployee employeeId={id} />
         <DeleteEmployee employeeId={id} />
         <AddEmployee />
       </form>
      </div>
    </main>
  );
} 
