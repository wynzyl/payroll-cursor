import { prisma } from '@/lib/prisma';
import UpdateEmployee from '@/app/components/Employees/UpdateEmployee';
import DeleteEmployee from '@/app/components/Employees/DeleteEmployee';


export default async function EmployeePage({params}: {params: Promise<{id: string}>}) {
  const { id } = await params;
  const employee = await prisma.employee.findUnique({
    where: { id }
  })

  console.log("employee", employee)
 

  return (
    <main>
     
      <div className="flex flex-col gap-4 min-h-screen bg-gray-200">
       <h2 className='text-2xl font-bold p-5 '>Employee Details</h2>
       <form className='flex flex-col gap-4 max-h-60 max-w-2xl px-5 '>
         <div className='flex flex-col gap-2'>
           <label className='text-sm font-medium text-blue-500'>First Name</label>
           <input 
             type="text"
             name="firstName"
             defaultValue={employee?.firstName}
             className='bg-gray-200 border border-blue-500 rounded px-3 py-2'
           />
         </div>

         <div className='flex flex-col gap-2'>
           <label className='text-sm font-medium text-blue-500'>Last Name</label>
           <input
             type="text" 
             name="lastName"
             defaultValue={employee?.lastName}
             className='bg-gray-200 border border-blue-500 rounded px-3 py-2'
           />
         </div>

         <div className='flex flex-col gap-2'>
           <label className='text-sm font-medium text-blue-500'>Email</label>
           <input
             type="email"
             name="email" 
             defaultValue={employee?.email || ''}
             className='bg-gray-200 border border-blue-500 rounded px-3 py-2'
           />
         </div>

         <div className='flex flex-col gap-2'>
           <label className='text-sm font-medium text-blue-500'>Position</label>
           <input
             type="text"
             name="position"
             defaultValue={employee?.position}
             className='bg-gray-200 border border-blue-500 rounded px-3 py-2'
           />
         </div>

         <div className='flex flex-col gap-2'>
           <label className='text-sm font-medium text-blue-500'>Daily Rate</label>
           <input
             type="number"
             name="dailyRate"
             defaultValue={employee?.dailyRate}
             className='bg-gray-200 border border-blue-500 rounded px-3 py-2'
           />
         </div>
         
        <UpdateEmployee employeeId={id} />
        <DeleteEmployee employeeId={id} />
       </form>
      </div>
    </main>
  );
} 
