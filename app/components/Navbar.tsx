import Link from "next/link";
import Image from "next/image";

interface NavbarProps {
  className?: string;
}

export default function Navbar() {
  return (
    <nav className="absolute top-0 left-0 w-full flex flex-row h-20 bg-violet-100 ">
    
      <div className="py-5  flex flex-row space-x-10 items-center">
      <Image className="mx-5 p-2" src="/YambanLogo.jpg" alt="logo" width={45} height={45} />  
      <Link href="/" className=" text-blue-500 hover:text-blue-700 hover:font-bold">Home</Link>
      <Link href="/Employees" className=" text-blue-500 hover:text-blue-700 hover:font-bold">Employees</Link>
      <Link href="/components/Payroll" className=" text-blue-500 hover:text-blue-700 hover:font-bold">Payroll</Link>
      <Link href="/components/Reports" className=" text-blue-500 hover:text-blue-700 hover:font-bold">Reports</Link>
      <Link href="/components/Settings" className=" text-blue-500 hover:text-blue-700 hover:font-bold">Settings</Link>
      </div>
      
      <div className=" flex flex-row mx-auto my-auto space-x-10 py-5 items-center justify-end">
        <Link href="/components/Login" className=" text-blue-500 hover:text-blue-600">Login</Link>
        <Link href="/components/Register" className=" text-blue-500 hover:text-blue-600">Register</Link>
      </div>

    </nav>
  );
}