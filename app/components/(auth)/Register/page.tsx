
export default function Register() {
    return (
      <div className="flex flex-col gap-4 p-10 mt-10">
        <h2 className="text-3xl mt-10 text-blue-500 font-bold text-center">Register</h2>
        <div className="bg-white p-6 rounded-lg max-w-md mx-auto w-full">
          <form className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-blue-500">Name</label>
              <input
                type="text"
                name="name"
                required
                className="border border-blue-500 rounded px-3 py-2"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-blue-500">Email</label>
              <input
                type="email"
                name="email"
                required
                className="border border-blue-500 rounded px-3 py-2"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-blue-500">Password</label>
              <input
                type="password"
                name="password"
                required
                className="border border-blue-500 rounded px-3 py-2"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-700 mt-4"
            >
              Register
            </button>
          </form>
        </div>
      </div>
    );
  }