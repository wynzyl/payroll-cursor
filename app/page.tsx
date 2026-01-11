import Link from 'next/link';
<<<<<<< Updated upstream
=======
import { prisma } from '../lib/prisma';
>>>>>>> Stashed changes

export default async function Main() {
  return (
    <main>
      
      <div className='flex flex-col gap-4 p-10'>
      <h1 className='text-4xl mt-50 text-blue-500 font-bold text-center'>Payroll Management System</h1>
      </div>

      <div className='flex flex-col gap-2 text-center p-2'>
        <p className='text-lg text-gray-500'>
          This system is designed to help you manage your employees and their payroll.
        <br />You can add, edit, and delete employees, and view their payroll information.
        <br />You can also view reports and generate payroll.
        <br />You can also view settings and manage your system.
        <br />You can also view reports and generate payroll.
        </p>  
      </div>
      
    </main>
  );
}
