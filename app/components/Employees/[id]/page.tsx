import { employeeService } from '@/server/services/employee.service';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import SubmitButton from './SubmitButton';

// Force dynamic rendering to prevent build-time database access
export const dynamic = 'force-dynamic';

export default async function EmployeePage({params}: {params: Promise<{id: string}>}) {
  const  {id}  = await params;
  const employee = await employeeService.getEmployeeById(id);

  if (!employee) {
    redirect('/components/Employees');
  }
  
  async function updateEmployeeWithId(formData: FormData) {
    'use server';
    
    const data = {
      firstName: formData.get('firstName') as string,
      lastName: formData.get('lastName') as string,
      email: formData.get('email') as string | null,
      position: formData.get('position') as string,
    };
    
    await employeeService.updateEmployee(id, data);
    
    // Revalidate the current page and the employees list page
    revalidatePath(`/components/Employees/${id}`);
    revalidatePath('/components/Employees');
    
    // Redirect to the employees list page
    redirect('/components/Employees');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-4">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8">
        <div className="flex flex-col gap-6">
          <div className="pt-4 text-center">
            <h1 className='text-4xl font-bold mb-2'>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-500 ">Employee Details</span>
            </h1>
            <div className="h-1 w-20 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full mx-auto"></div>
          </div>
          <form action={updateEmployeeWithId} className='flex flex-col gap-4 max-w-2xl mx-auto bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-6 rounded-xl shadow-xl'>
        <div className='flex flex-col gap-4 min-w-[500px]'>
          <div className='flex justify-center flex-col py-2'>
            <label className='text-sm font-medium text-slate-300 mb-1'>First Name</label>
            <input 
              type="text"
              name="firstName"
              defaultValue={employee.firstName}
              className='bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500'
            />
          </div>

          <div className='flex flex-col gap-2 py-2'>
            <label className='text-sm font-medium text-slate-300'>Last Name</label>
            <input
              type="text" 
              name="lastName"
              defaultValue={employee.lastName}
              className='bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500'
            />
          </div>

          <div className='flex flex-col gap-2 py-2'>
            <label className='text-sm font-medium text-slate-300'>Email</label>
            <input
              type="email"
              name="email" 
              defaultValue={employee.email || ''}
              className='bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500'
            />
          </div>

          <div className='flex flex-col gap-2 py-2'>
            <label className='text-sm font-medium text-slate-300'>Position</label>
            <input
              type="text"
              name="position"
              defaultValue={employee.position}
              className='bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500'
            />
          </div>
        </div>
                  
        <SubmitButton />
      </form>
        </div>
      </div>
    </div>
  );
} 
