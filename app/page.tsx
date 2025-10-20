import { PrismaClient, Employee } from '@prisma/client';
import Employees from './components/Employees';
import getEmployee from './components/Employee';


  async function getEmployees(prisma: PrismaClient = new PrismaClient()):  Promise<Employee[]>  {   
  const employees = await prisma.employee.findMany({
    orderBy: {
      position: 'asc',
    },
  });
  console.log({employees});
  return employees as Employee[];
}

export default async function Home() {
  const employees = await getEmployees(new PrismaClient());

  return (
    <div>
      <h1 className='text-2xl font-bold'>Payroll Management System</h1>
      <div className="flex flex-col gap-4">
       <h2 className='text-xl font-bold'>Employees</h2>
       <div className='overflow-x-auto'>
         <table className='min-w-full bg-gray-500 border border-gray-200'>
           <thead className='bg-gray-900 text-white'>
             <tr className='text-white'>
               <th className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'>Name</th>
               <th className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'>Email</th>
               <th className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'>Position</th>
               <th className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'>Daily Rate</th>
               <th className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'>Details</th>
              
             </tr>
           </thead>
           <tbody className='bg-black divide-y divide-gray-200'>
             {employees.map((employee) => (
               <tr key={employee.id} className='hover:bg-gray-900 text-gray-10'>
                 <td className='px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-100'>
                   {employee.firstName} {employee.lastName}
                 </td>
                 <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-100'>
                   {employee.email || 'N/A'}
                 </td>
                 <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-100'>
                   {employee.position}
                 </td>
                 <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-100'>
                   ${employee.dailyRate.toFixed(2)}
                 </td>
                
                 <button className='px-6 py-4 whitespace-nowrap text-sm text-blue-500'> Details </button>
                 <button className='px-6 py-4 whitespace-nowrap text-sm text-blue-500'> Delete </button>
                 <button 
                   onClick={() => handleEditEmployee(employee.id)}
                   className='px-6 py-4 whitespace-nowrap text-sm text-blue-500'
                 >
                   Edit
                 </button>
               </tr>
             ))}
           </tbody>
         </table>
       </div>
      </div>
    </div>
  );
} 
