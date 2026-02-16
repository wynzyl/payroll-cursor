import { employeeService } from '@/server/services/employee.service';
import EmployeesClient from './EmployeesClient';

// Force dynamic rendering to prevent build-time database access
export const dynamic = 'force-dynamic';

export default async function EmployeesPage() {
  const employees = await employeeService.getAllEmployees();

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8">
        <div className="flex flex-col gap-6">
          <div className="text-center mb-6 pt-4 relative z-10">
            <h1 className="text-4xl font-bold mb-2 block text-primary">
              Employees
            </h1>
            <div className="h-1 w-20 bg-primary rounded-full mx-auto"></div>
          </div>
          <EmployeesClient initialEmployees={employees} />
        </div>
      </div>
    </div>
  );
}
