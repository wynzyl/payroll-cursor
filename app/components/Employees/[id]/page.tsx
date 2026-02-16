import { employeeService } from '@/server/services/employee.service';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import SubmitButton from './SubmitButton';
import DeleteButton from './DeleteButton';

// Force dynamic rendering to prevent build-time database access
export const dynamic = 'force-dynamic';

export default async function EmployeePage({params}: {params: Promise<{id: string}>}) {
  const  {id}  = await params;
  const employee = await employeeService.getEmployeeById(id);

  if (!employee) {
    redirect('/components/Employees');
  }

  // Check if employee is soft deleted
  if (employee.deletedAt) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8">
          <div className="bg-card/50 backdrop-blur-sm border border-destructive/30 rounded-xl p-6 text-center">
            <h2 className="text-2xl font-bold text-destructive mb-2">Employee Deleted</h2>
            <p className="text-card-foreground mb-4">
              This employee was deleted on {new Date(employee.deletedAt).toLocaleDateString()}.
            </p>
            <a
              href="/components/Employees"
              className="text-primary hover:text-primary/80 underline"
            >
              Back to Employees
            </a>
          </div>
        </div>
      </div>
    );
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

  async function deleteEmployeeAction() {
    'use server';

    try {
      await employeeService.softDeleteEmployee(id);
      revalidatePath('/components/Employees');
      redirect('/components/Employees');
    } catch (error: any) {
      // Error will be caught by DeleteButton and shown to user
      throw error;
    }
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8">
        <div className="flex flex-col gap-6">
          <div className="pt-4 text-center">
            <h1 className='text-4xl font-bold mb-2'>
              <span className="text-primary">Employee Details</span>
            </h1>
            <div className="h-1 w-20 bg-primary rounded-full mx-auto"></div>
          </div>
          <form action={updateEmployeeWithId} className='flex flex-col gap-4 max-w-2xl mx-auto bg-card/50 backdrop-blur-sm border border-border p-6 rounded-xl shadow-xl'>
        <div className='flex flex-col gap-4 min-w-[500px]'>
          <div className='flex justify-center flex-col py-2'>
            <label className='text-sm font-medium text-card-foreground mb-1'>First Name</label>
            <input
              type="text"
              name="firstName"
              defaultValue={employee.firstName}
              className='bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring'
            />
          </div>

          <div className='flex flex-col gap-2 py-2'>
            <label className='text-sm font-medium text-card-foreground'>Last Name</label>
            <input
              type="text"
              name="lastName"
              defaultValue={employee.lastName}
              className='bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring'
            />
          </div>

          <div className='flex flex-col gap-2 py-2'>
            <label className='text-sm font-medium text-card-foreground'>Email</label>
            <input
              type="email"
              name="email"
              defaultValue={employee.email || ''}
              className='bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring'
            />
          </div>

          <div className='flex flex-col gap-2 py-2'>
            <label className='text-sm font-medium text-card-foreground'>Position</label>
            <input
              type="text"
              name="position"
              defaultValue={employee.position}
              className='bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring'
            />
          </div>
        </div>

        <div className="flex gap-2 justify-between mt-4">
          <DeleteButton
            employeeName={`${employee.firstName} ${employee.lastName}`}
            deleteAction={deleteEmployeeAction}
          />
          <SubmitButton />
        </div>
      </form>
        </div>
      </div>
    </div>
  );
}
