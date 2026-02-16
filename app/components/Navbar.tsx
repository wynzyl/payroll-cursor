"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

interface NavbarProps {
  className?: string;
}

const navigationLinks = [
  { href: "/", label: "Home" },
  { href: "/components/Employees", label: "Employees" },
  { href: "/components/Payroll", label: "Payroll" },
  { href: "/components/Reports", label: "Reports" },
  { href: "/components/Print", label: "Print" },
];

const authLinks = [
  { href: "/components/Login", label: "Login" },
  { href: "/components/Register", label: "Register", isButton: true },
];

const linkBaseClasses = "text-sm font-medium tracking-wide text-muted-foreground hover:text-foreground transition-all duration-200 ease-in-out";
const linkActiveClasses = "text-sm font-medium tracking-wide text-primary transition-all duration-200 ease-in-out";
const buttonClasses = "text-sm font-semibold tracking-wide text-foreground bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 px-5 py-2 rounded-lg transition-all duration-200 ease-in-out shadow-sm";

export default function Navbar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  return (
    <header className="absolute top-0 left-1 right-0 z-50 bg-background/70 backdrop-blur-md border-b border-border print:relative print:left-0 print:bg-white print:border-gray-300">
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 xl:px-20 print:max-w-full print:px-4">
        <div className="flex items-center justify-between h-16 print:h-auto print:py-2">
          {/* Logo and Navigation Links */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center group mr-16 p-4 print:mr-4">
              <Image 
                className="h-8 w-8 transition-transform duration-300 group-hover:scale-105 print:h-6 print:w-6" 
                src="/YambanLogo.jpg" 
                alt="logo" 
                width={32} 
                height={32} 
              />
              {/* Print-only title */}
              <span className="hidden print:inline-block ml-3 text-lg font-bold text-gray-900">
                Payroll Deductions Report
              </span>
            </Link>
            
            <nav className="hidden md:flex items-center gap-16 print:hidden">
              {navigationLinks.map((link) => (
                <Link 
                  key={link.href}
                  href={link.href} 
                  className={isActive(link.href) ? linkActiveClasses : linkBaseClasses}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
          
          {/* Auth Links */}
          <div className="flex items-center gap-16 print:hidden">
            {authLinks.map((link) => (
              <Link 
                key={link.href}
                href={link.href} 
                className={link.isButton ? buttonClasses : (isActive(link.href) ? linkActiveClasses : linkBaseClasses)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}