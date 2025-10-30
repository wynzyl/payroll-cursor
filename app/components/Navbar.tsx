import Link from "next/link";


export default function Navbar() {
  return (
    <div className="bg-white text-blue-500 hover:text-blue-600 p-5 space-x-2 flex justify-left items-center">
      <Link href="/" className=" text-blue-500 hover:text-blue-600 ">Home</Link>
      <Link href="/Employee" className=" text-blue-500 hover:text-blue-600">Employees</Link>
      <Link href="/components/Payroll" className=" text-blue-500 hover:text-blue-600">Payroll</Link>
      <Link href="/components/Reports" className=" text-blue-500 hover:text-blue-600">Reports</Link>
      <Link href="/components/Settings" className=" text-blue-500 hover:text-blue-600">Settings</Link>
      <div className="flex space-x-3 items-center justify-right">
        <Link href="/components/Login" className=" text-blue-500 hover:text-blue-600">Login</Link>
        <Link href="/components/Register" className=" text-blue-500 hover:text-blue-600">Register</Link>
      </div>
    </div>
  );
}