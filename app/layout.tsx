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
      
        
          <body className="bg-background text-foreground max-h-screen  ml-1">
            <div className="pt-1 pb-4">
            <Navbar />
              {children}
            </div>
          
            </body>
            
   
    </html>
  );
}
