import Link from "next/link";
import Image from "next/image";

export default function Navbar() {
  return (
    <div className="bg-white text-blue-500 hover:text-blue-600 p-5 space-x-2 flex justify-left items-center">
      <div> <Image src="/Logo.svg" alt="logo" width={45} height={45} /> </div>
<div className="flex flex-row space-x-10 items-center">
      <Link href="/" className=" text-blue-500 hover:text-blue-600 ">Home</Link>
      <Link href="/Employee" className=" text-blue-500 hover:text-blue-600">Employees</Link>
      <Link href="/components/Payroll" className=" text-blue-500 hover:text-blue-600">Payroll</Link>
      <Link href="/components/Reports" className=" text-blue-500 hover:text-blue-600">Reports</Link>
      <Link href="/components/Settings" className=" text-blue-500 hover:text-blue-600">Settings</Link>
      </div>
      <div className="mx-auto absolute right-0 flex space-x-2 p-5 align-right">
        <Link href="/components/Login" className=" text-blue-500 hover:text-blue-600">Login</Link>
        <Link href="/components/Register" className=" text-blue-500 hover:text-blue-600">Register</Link>
      </div>
    </div>
  );
}