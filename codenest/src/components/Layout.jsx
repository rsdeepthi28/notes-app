import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout({ children }) {
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { to: "/",         label: "Dashboard", icon: "⊞" },
    { to: "/note/new", label: "New Note",  icon: "✦" },
  ];

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#0d0f17" }}>

      {/* Sidebar */}
      <aside style={{ background: "#111318", borderRight: "1px solid #1e2030", width: "220px" }}
        className="flex flex-col flex-shrink-0">

        {/* Logo */}
        <div style={{ borderBottom: "1px solid #1e2030" }} className="px-5 py-5">
          <div className="font-mono text-base font-bold" style={{ color: "#a78bfa" }}>⟨ CodeNest /⟩</div>
          <div className="text-xs mt-1" style={{ color: "#374151", letterSpacing: "2px" }}>CODE + NOTES</div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <div className="text-xs px-3 mb-3" style={{ color: "#374151", letterSpacing: "2px" }}>WORKSPACE</div>
          {navItems.map((item) => {
            const isActive = item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to) && item.to !== "/";
            return (
              <Link key={item.to} to={item.to}
                style={isActive ? {
                  background: "rgba(124,108,250,0.12)",
                  borderColor: "rgba(124,108,250,0.3)",
                  color: "#a78bfa",
                  border: "1px solid rgba(124,108,250,0.3)",
                } : {
                  color: "#4b5563",
                  border: "1px solid transparent",
                }}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all hover:text-gray-300"
                onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = "#1a1d2a"; }}
                onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
              >
                <span className="text-sm">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div style={{ borderTop: "1px solid #1e2030" }} className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
              style={{ background: "linear-gradient(135deg, #7c3aed, #a78bfa)" }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <div className="text-sm font-medium text-gray-300 truncate">{user?.name}</div>
              <div className="text-xs truncate" style={{ color: "#374151" }}>{user?.email}</div>
            </div>
          </div>
          <button onClick={() => { logout(); navigate("/login"); }}
            className="w-full text-xs py-1.5 rounded-lg transition-all"
            style={{ color: "#4b5563" }}
            onMouseEnter={(e) => { e.currentTarget.style.color = "#f87171"; e.currentTarget.style.background = "rgba(248,113,113,0.08)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "#4b5563"; e.currentTarget.style.background = "transparent"; }}>
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto" style={{ background: "#0d0f17" }}>
        <div className="max-w-5xl mx-auto px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}