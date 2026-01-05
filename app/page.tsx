import Link from 'next/link';

export default async function Main() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 px-4 sm:px-6 lg:px-8">
      <div className='flex flex-col rounded-lg items-center justify-center pt-12 pb-8 w-full'>
        <h1 className='text-5xl text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-500 font-bold mb-4'>
          Payroll Management System
        </h1>
        <div className="h-1 w-24 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full"></div>
      </div> 

      <div className='flex flex-col items-center justify-start w-full px-4 pb-8'>
        <div className='flex flex-col items-center justify-center text-slate-300 bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-8 rounded-xl max-w-3xl shadow-xl'>
          <p className='text-lg leading-relaxed text-center'>
            This system is designed to help you manage your employees and their payroll.
            <br className="my-2" />
            You can add, edit, and delete employees, and view their payroll information.
            <br className="my-2" />
            You can also view reports and generate payroll.
            <br className="my-2" />
            You can also view settings and manage your system.
          </p>  
        </div>
      </div>
    </main>
  );
}
