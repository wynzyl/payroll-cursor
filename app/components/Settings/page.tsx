

export default function Settings() {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8">
          <div className="flex flex-col gap-6">
            <div className="text-center mb-6 pt-4">
              <h1 className="text-4xl font-bold mb-2">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-500">Settings</span>
              </h1>
              <div className="h-1 w-20 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full mx-auto"></div>
            </div>
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-8 rounded-xl shadow-xl max-w-2xl mx-auto">
              <p className="text-slate-300 text-center text-lg">
                Settings functionality coming soon.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }