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
    <main>
    <html lang="en">
           <body>
          <div>
            <Navbar className="bg-blue-500 text-white py-5 px-10"/>
            {children}
            </div>
        </body>
      
    </html>
    </main>
  );
}
