import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Dashboard from "./pages/Dashboard";
import NotePage from "./pages/NotePage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ViewNote from "./pages/ViewNote";
import SharedNote from "./pages/SharedNote";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="h-screen bg-slate-900 flex items-center justify-center">
      <div className="text-violet-400 font-mono text-sm animate-pulse">Loading CodeNest…</div>
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <div className="h-screen bg-slate-900 text-gray-200">
      <Routes>
        {/* Public */}
        <Route path="/login"  element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/signup" element={<GuestRoute><Signup /></GuestRoute>} />
        <Route path="/shared/:token" element={<SharedNote />} />

        {/* Protected */}
        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/note/new" element={<ProtectedRoute><NotePage /></ProtectedRoute>} />
        <Route path="/note/edit/:id" element={<ProtectedRoute><NotePage /></ProtectedRoute>} />
        <Route path="/note/:id" element={<ProtectedRoute><ViewNote /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}