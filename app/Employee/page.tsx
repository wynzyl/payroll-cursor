import { PrismaClient } from '@prisma/client';
import Link from 'next/link';


const prisma = new PrismaClient()

export default async function EmployeesPage() {
  const employees = await prisma.employee.findMany()

  return (
    <main>
     
      <div className="flex flex-col gap-4 p-10">
       <h2 className='text-3xl  text-blue-500 font-bold text-center'>Employees</h2>
       <div className='overflow-x-auto'>
         <ul className='w-full text-black border border-gray-500 divide-y divide-gray-200'>
           {employees.map((employee) => (
             <li key={employee.id} className='hover:bg-blue-200 p-4'>
               <div className='grid grid-cols-6 gap-4'>
                 <div className='text-medium font-medium text-blue-500'>
                   {employee.firstName} {employee.lastName}
                 </div>
                 <div className='text-sm text-blue-500'>
                   {employee.email || 'N/A'}
                 </div>
                 <div className='text-sm text-blue-500'>
                   {employee.position}
                 </div>
                 <div className='text-sm text-blue-500'>
                   {employee.dailyRate.toFixed(2)}
                 </div>
                 <div className='text-sm text-blue-500 hover:text-blue-600'> 
                  <Link href={`/Employee/${employee.id}`}>  View Details </Link> </div>
               </div>
             </li>    
           ))}
         </ul>
       </div>
      </div>
    </main>
  );
} 