import prisma from '@/prisma/client';
import Link from 'next/link';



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
    orderBy: {
      lastName: 'asc',
    },
    });
  
  // console.log( "employees", employees );

  return (
    <main>
      <div className="flex flex-col gap-4 p-10">
        <h2 className="text-3xl mt-20 text-blue-500 font-bold text-center">Employees</h2>
        <div className="overflow-x-auto">
          <ul className="w-full text-black  divide-y divide-gray-300">
            {employees.map((employee) => (
              <li key={employee.id} className="hover:bg-blue-200 p-4">
                <div className="grid grid-cols-6 gap-4">
                  <div className="font-normal text-blue-700">
                    {employee.firstName} {employee.lastName}
                  </div>
                  <div className="font-normal text-blue-700">
                    {employee.email || 'N/A'}
                  </div>
                  <div className="font-normal text-blue-700">
                    {employee.position}
                  </div>
                  <div className="font-normal text-blue-700">
                    {employee.createdAt.toLocaleDateString()}
                  </div>
                  <div className="font-normal text-blue-700">
                    {employee.updatedAt.toLocaleDateString()}
                  </div>
                  <div className="font-normal text-blue-700"> 
                    <Link href={`/Employees/${employee.id}`}>  View Details </Link>
                    </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
