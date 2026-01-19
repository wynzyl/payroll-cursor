<<<<<<< Updated upstream

import Link from 'next/link';

import { prisma } from '@/prisma/client';


=======
import Link from 'next/link';
import { prisma } from '../lib/prisma';
>>>>>>> Stashed changes


const HomePage = () => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 px-6">
      <div className="max-w-4xl w-full text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-center">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-500">
              Employee Management
            </span>
            <br />
            <span className="text-slate-100">System</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto px-4 pt-4">
            A comprehensive solution for monitoring employees, managing payroll, and generating detailed reports for your organization.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link 
            href="/components/Employees" 
            className="w-full sm:flex-1 px-8 py-4 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-violet-500/20 text-center"
          >
            View Employees
          </Link>
          <Link 
            href="/components/Payroll" 
            className="w-full sm:flex-1 px-8 py-4 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold rounded-xl border border-slate-700 transition-all duration-200 text-center"
          >
            Manage Payroll
          </Link>
          <Link 
            href="/components/Reports" 
            className="w-full sm:flex-1 px-8 py-4 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold rounded-xl border border-slate-700 transition-all duration-200 text-center"
          >
            Reports
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
          <div className="p-6 bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-2xl text-left">
            <div className="w-12 h-12 bg-violet-500/10 rounded-lg flex items-center justify-center mb-4 text-violet-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-100 mb-2">Employee Tracking</h3>
            <p className="text-slate-400 text-sm">Keep track of your workforce with detailed profiles and position management.</p>
          </div>

          <div className="p-6 bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-2xl text-left">
            <div className="w-12 h-12 bg-violet-500/10 rounded-lg flex items-center justify-center mb-4 text-violet-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75m0 1.5v.75m0 1.5v.75m0 1.5V15m11.452-1.5-1.425 1.425m0 0L12 13.5m1.425 1.425L12 16.35m1.425-1.425 1.425 1.425M11.452 4.5 13.5 6.548m0 0 2.048-2.048m-2.048 2.048L11.452 8.595m2.048-2.048 2.048 2.048M15 15h.008v.008H15V15Zm0-2.25h.008v.008H15v-.008ZM15 10.5h.008v.008H15V10.5Zm0-2.25h.008v.008H15V8.25Z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-100 mb-2">Payroll Management</h3>
            <p className="text-slate-400 text-sm">Automate weekly payroll generation and manage salary structures efficiently.</p>
          </div>

          <div className="p-6 bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-2xl text-left">
            <div className="w-12 h-12 bg-violet-500/10 rounded-lg flex items-center justify-center mb-4 text-violet-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m-10.5-6h10.5" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-100 mb-2">Detailed Reporting</h3>
            <p className="text-slate-400 text-sm">Gain insights into your company's performance with comprehensive reports.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomePage