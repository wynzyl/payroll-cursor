import Link from "next/link";
import Image from "next/image";

interface NavbarProps {
  className?: string;
}

export default function Navbar({ className }: NavbarProps) {
  return (
    <nav className={className}>
     

      <div className="mx-auto py-5 absolute left-0 flex flex-row space-x-10 items-center">
      <Image className="mx-5 p-2" src="/YambanLogo.jpg" alt="logo" width={45} height={45} />  
      <Link href="/" className=" text-blue-500 hover:text-blue-600 ">Home</Link>
      <Link href="/Employees" className=" text-blue-500 hover:text-blue-600">Employees</Link>
      <Link href="/components/Payroll" className=" text-blue-500 hover:text-blue-600">Payroll</Link>
      <Link href="/components/Reports" className=" text-blue-500 hover:text-blue-600">Reports</Link>
      <Link href="/components/Settings" className=" text-blue-500 hover:text-blue-600">Settings</Link>
      </div>
      
      <div className="mx-auto absolute right-0 flex space-x-2 p-5 align-right">
        <Link href="/components/Login" className=" text-blue-500 hover:text-blue-600">Login</Link>
        <Link href="/components/Register" className=" text-blue-500 hover:text-blue-600">Register</Link>
      </div>

    </nav>
  );
}