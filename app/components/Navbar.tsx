import Link from "next/link";
import Image from "next/image";

interface NavbarProps {
  className?: string;
}

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-slate-900/60 backdrop-blur-xl border-b border-slate-800/30">
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 xl:px-20">
        <div className="flex items-center justify-between h-14">
          {/* Logo and Navigation Links */}
          <div className="flex items-center">
            <div className="mr-12">
              <Image 
                className="h-7 w-7" 
                src="/YambanLogo.jpg" 
                alt="logo" 
                width={28} 
                height={28} 
              />
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              <Link 
                href="/" 
                className="text-sm text-slate-500 hover:text-slate-100 transition-colors duration-150"
              >
                Home
              </Link>
              <Link 
                href="/Employees" 
                className="text-sm text-slate-500 hover:text-slate-100 transition-colors duration-150"
              >
                Employees
              </Link>
              <Link 
                href="/components/Payroll" 
                className="text-sm text-slate-500 hover:text-slate-100 transition-colors duration-150"
              >
                Payroll
              </Link>
              <Link 
                href="/components/Reports" 
                className="text-sm text-slate-500 hover:text-slate-100 transition-colors duration-150"
              >
                Reports
              </Link>
              <Link 
                href="/components/Settings" 
                className="text-sm text-slate-500 hover:text-slate-100 transition-colors duration-150"
              >
                Settings
              </Link>
            </div>
          </div>
          
          {/* Auth Links */}
          <div className="flex items-center space-x-6">
            <Link 
              href="/components/Login" 
              className="text-sm text-slate-500 hover:text-slate-100 transition-colors duration-150"
            >
              Login
            </Link>
            <Link 
              href="/components/Register" 
              className="text-sm text-slate-100 bg-slate-800/40 hover:bg-slate-800/60 px-4 py-1.5 rounded transition-all duration-150"
            >
              Register
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}