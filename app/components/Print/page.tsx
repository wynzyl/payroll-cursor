

export default function Print() {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8">
          <div className="flex flex-col gap-6">
            <div className="text-center mb-6 pt-4">
              <h1 className="text-4xl font-bold mb-2">
                <span className="text-primary">Print</span>
              </h1>
              <div className="h-1 w-20 bg-primary rounded-full mx-auto"></div>
            </div>
            <div className="bg-card/50 backdrop-blur-sm border border-border p-8 rounded-xl shadow-xl max-w-2xl mx-auto">
              <p className="text-card-foreground text-center text-lg">
                Print functionality coming soon.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
