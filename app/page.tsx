import { PrismaClient } from '@prisma/client';
import Link from 'next/link';


//   async function getEmployees(prisma: PrismaClient = new PrismaClient()):  Promise<Employee[]>  {   
//   const employees = await prisma.employee.findMany({
//     orderBy: {
//       lastName: 'asc',
//     },
//   });
//   console.log({employees});
//   return employees as Employee[];
// }

const prisma = new PrismaClient()

export default async function Main() {
  const employees = await prisma.employee.findMany()

  return (
    <div>
      <h1 className='text-2xl font-bold'>Payroll Management System</h1>
      <div className="flex flex-col gap-4">
       <h2 className='text-xl font-bold'>Employees</h2>
       <div className='overflow-x-auto'>
         <ul className='w-full bg-black border border-gray-500 divide-y divide-gray-200'>
           {employees.map((employee) => (
             <li key={employee.id} className='hover:bg-gray-900 p-4'>
               <div className='grid grid-cols-6 gap-4'>
                 <div className='text-sm font-medium text-gray-100'>
                   {employee.firstName} {employee.lastName}
                 </div>
                 <div className='text-sm text-gray-100'>
                   {employee.email || 'N/A'}
                 </div>
                 <div className='text-sm text-gray-100'>
                   {employee.position}
                 </div>
                 <div className='text-sm text-gray-100'>
                   ${employee.dailyRate.toFixed(2)}
                 </div>
                 <div className='text-sm text-blue-500'>
                  <Link href={`/Employee?id=${employee.id}`}>{employee.lastName}</Link>
                 </div>
                 <div className='text-sm text-blue-500'>
                   Delete
                 </div>
               </div>
             </li>
           ))}
         </ul>
       </div>
      </div>
    </div>
  );
} 
