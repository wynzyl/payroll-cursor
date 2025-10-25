import Link from 'next/link';






export default async function Main() {
  return (
    <div>
      <h1 className='text-2xl font-bold'>Payroll Management System</h1>
      <div>
        <Link href={'/Employee'}>Employees</Link>
      </div>
    </div>
  );
}
