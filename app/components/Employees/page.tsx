import prisma from '@/prisma/client';
import Link from 'next/link';

// Helper function to convert string to Camel Case (Title Case)
function toCamelCase(str: string | null | undefined): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default async function EmployeesPage() {
  
  const employees = await prisma.employee.findMany({
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      position: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: [
      {
        lastName: 'asc',
      },
      {
        firstName: 'asc',
      },
    ],
    });
  
  // console.log( "employees", employees );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-4">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8">
        <div className="flex flex-col gap-6">
          <div className="text-center mb-6 pt-4 relative z-10">
            <h1 className="text-4xl font-bold  mb-2 block" style={{ color: '#a78bfa', visibility: 'visible', opacity: 1 }}>
              Employees
            </h1>
            <div className="h-1 w-20 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full mx-auto"></div>
          </div>
          <div className="overflow-x-auto px-4">
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl shadow-xl overflow-hidden">
              <div className=" overflow-x-auto px-4">
                <table className="w-full p-4">
                  <thead>
                    <tr className="bg-slate-900/50 border-b border-slate-700">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Email</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Position</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Created</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Updated</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((employee) => (
                      <tr key={employee.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors duration-200">
                        <td className="px-6 py-4 text-slate-300 font-medium">
                          {employee.firstName} {employee.lastName}
                        </td>
                        <td className="px-6 py-4 text-slate-400">
                          {employee.email || 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-slate-300">
                          {toCamelCase(employee.position)}
                        </td>
                        <td className="px-6 py-4 text-slate-400">
                          {employee.createdAt.toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-slate-400">
                          {employee.updatedAt.toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4"> 
                          <Link href={`/components/Employees/${employee.id}`} className="text-violet-400 hover:text-violet-300 underline transition-colors duration-200">
                            View Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
