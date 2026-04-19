import { Link } from "react-router-dom";

export default function Layout({ children }) {
  return (
    <div className="h-screen bg-slate-900 text-gray-200 flex flex-col">
      
      {/* Navbar */}
      <div className="h-14 bg-gray-950 border-b border-gray-800 flex items-center px-6">
        <h1 className="text-lg font-semibold text-green-400">
          CodeNest
        </h1>
      </div>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Sidebar */}
        <div className="w-64 bg-gray-950 border-r border-gray-800 p-4">
          <Link
            to="/"
            className="block w-full bg-green-500 hover:bg-green-600 transition rounded-lg py-2 text-black font-semibold text-center"
          >
            + New Note
          </Link>

          <div className="mt-6 space-y-3 text-gray-400">
            <p className="hover:text-white cursor-pointer transition">
              My Notes
            </p>
            <p className="hover:text-white cursor-pointer transition">
              Shared
            </p>
            <p className="hover:text-white cursor-pointer transition">
              Public
            </p>
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 p-6 overflow-auto">
          {children}
        </div>

      </div>
    </div>
  );
}