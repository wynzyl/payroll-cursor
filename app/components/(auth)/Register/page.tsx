
export default function Register() {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 py-8">
          <div className="flex flex-col gap-6">
            <div className="text-center mb-6 pt-4">
              <h1 className="text-4xl font-bold mb-2">
                <span className="text-primary">Register</span>
              </h1>
              <div className="h-1 w-20 bg-primary rounded-full mx-auto"></div>
            </div>
            <div className="bg-card/50 backdrop-blur-sm border border-border p-8 rounded-xl shadow-xl max-w-md mx-auto w-full">
          <form className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-card-foreground">Name</label>
              <input
                type="text"
                name="name"
                required
                className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-card-foreground">Email</label>
              <input
                type="email"
                name="email"
                required
                className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-card-foreground">Password</label>
              <input
                type="password"
                name="password"
                required
                className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <button
              type="submit"
              className="bg-primary hover:bg-primary/80 text-primary-foreground px-4 py-2 rounded-lg transition-colors duration-200 mt-4"
            >
              Register
            </button>
          </form>
            </div>
          </div>
        </div>
      </div>
    );
  }
