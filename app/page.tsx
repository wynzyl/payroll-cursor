import Link from 'next/link';

export default async function Main() {
  return (
    <main>
      
      <div className='flex flex-col  rounded-lg items-center justify-end  my-10 h-50 w-full'>
      <h1 className='text-4xl  text-blue-500 font-bold '>Payroll Management System</h1>
      </div> 

      <div className= 'flex flex-col   items-center justify-start h-30 w-full'>
        <p className='flex flex-col items-center justify-center text-[13px] text-gray-500'>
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
