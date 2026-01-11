import type { Metadata } from "next";
import Navbar from "./components/Navbar";
import "./globals.css";


export const metadata: Metadata = {
  title: "Employee Management System",
  description: "Employee Monitoring and Management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      
        
          <body className="bg-slate-900 text-slate-100 min-h-screen ml-1">
         
            <Navbar />
            <div className="pt-16 pb-8">
              {children}
            </div>
          
            </body>
            
   
    </html>
  );
}
