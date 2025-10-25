import { PrismaClient } from '@prisma/client';
import Link from 'next/link';


const prisma = new PrismaClient()

export default async function EmployeePage({params}: {params: {id: string}}) {
  const employee = await prisma.employee.findUnique({
    where: { id: params.id }
  })

  console.log("employee", employee)
 

  return (
    <main>
     
      <div className="flex flex-col gap-4 ">
       <h2 className='text-2xl font-bold mx-100 p-5'>Employee Details</h2>
       <form className='flex flex-col gap-4 max-w-lg mx-100 border-1 p-10'>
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

         <button 
           type="submit"
           className='bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded'
         >
           Update Employee
         </button>
       </form>
      </div>
    </main>
  );
} 
