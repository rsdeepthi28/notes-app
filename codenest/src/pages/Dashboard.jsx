import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { useApi } from "../hooks/useApi";
import { useAuth } from "../context/AuthContext";

function timeSince(iso) {
  const d = (Date.now() - new Date(iso)) / 1000;
  if (d < 60) return "just now";
  if (d < 3600) return `${Math.floor(d / 60)}m ago`;
  if (d < 86400) return `${Math.floor(d / 3600)}h ago`;
  return `${Math.floor(d / 86400)}d ago`;
}

export default function Dashboard() {
  const { apiFetch } = useApi();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [notes, setNotes]       = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [activeTag, setActiveTag] = useState(null);
  const searchTimer = useRef(null);

  useEffect(() => { fetchNotes(); }, []);

  async function fetchNotes() {
    // Always load from localStorage first for instant display
    const local = JSON.parse(localStorage.getItem("cn_notes") || "[]");
    setNotes(local);
    setFiltered(local);
    setLoading(false);

    // Then sync from backend if available
    try {
      const data = await apiFetch("/notes");
      if (Array.isArray(data) && data.length >= local.length) {
        // Merge: backend is source of truth but keep local-only notes
        const backendIds = new Set(data.map((n) => n.id));
        const localOnly = local.filter((n) => !backendIds.has(n.id));
        const merged = [...data, ...localOnly];
        setNotes(merged);
        setFiltered(merged);
        localStorage.setItem("cn_notes", JSON.stringify(merged));
      }
    } catch {
      // Backend offline — use local only, that's fine
    }
  }

  // Search filter
  useEffect(() => {
    clearTimeout(searchTimer.current);
    const q = search.trim().toLowerCase();
    if (!q) {
      setFiltered(activeTag ? notes.filter((n) => (n.tags || []).includes(activeTag)) : notes);
      return;
    }
    searchTimer.current = setTimeout(() => {
      let results = notes.filter((n) =>
        (n.title || "").toLowerCase().includes(q) ||
        JSON.stringify(n.content || "").toLowerCase().includes(q) ||
        (n.tags || []).some((t) => t.toLowerCase().includes(q))
      );
      if (activeTag) results = results.filter((n) => (n.tags || []).includes(activeTag));
      setFiltered(results);
    }, 200);
  }, [search, notes, activeTag]);

  useEffect(() => {
    if (!activeTag) { setFiltered(notes); return; }
    setFiltered(notes.filter((n) => (n.tags || []).includes(activeTag)));
  }, [activeTag, notes]);

  async function deleteNote(id, e) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Delete this note?")) return;
    const updated = notes.filter((n) => n.id !== id);
    setNotes(updated);
    setFiltered(updated.filter((n) => !activeTag || (n.tags || []).includes(activeTag)));
    localStorage.setItem("cn_notes", JSON.stringify(updated));
    try { await apiFetch(`/notes/${id}`, { method: "DELETE" }); } catch {}
  }

  const allTags = [...new Set(notes.flatMap((n) => n.tags || []))];

  return (
    <Layout>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Hey, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">Your workspace</p>
        </div>
        <Link to="/note/new"
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white text-sm px-5 py-2.5 rounded-xl transition-all font-semibold shadow-lg shadow-violet-900/30">
          + New Note
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Notes", value: notes.length, icon: "📝" },
          { label: "Tags", value: allTags.length, icon: "🏷️" },
          { label: "Account", value: user?.email?.split("@")[0], icon: "👤" },
        ].map((s) => (
          <div key={s.label} className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
            <div className="text-xl mb-2">{s.icon}</div>
            <div className="text-xs text-gray-500 uppercase tracking-widest mb-1">{s.label}</div>
            <div className="text-lg font-bold text-violet-400 font-mono truncate">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">🔍</span>
        <input type="text" placeholder="Search notes by title, content or tag…"
          value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-gray-900 border border-gray-800 focus:border-violet-600 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-200 placeholder-gray-600 outline-none transition" />
      </div>

      {/* Tags */}
      {allTags.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-6">
          <button onClick={() => setActiveTag(null)}
            className={`text-xs px-3 py-1.5 rounded-full border transition font-mono ${
              !activeTag ? "bg-violet-700 border-violet-500 text-white" : "border-gray-700 text-gray-500 hover:border-gray-500 hover:text-gray-300"
            }`}>
            All
          </button>
          {allTags.map((tag) => (
            <button key={tag} onClick={() => setActiveTag(activeTag === tag ? null : tag)}
              className={`text-xs px-3 py-1.5 rounded-full border transition font-mono ${
                activeTag === tag ? "bg-violet-700 border-violet-500 text-white" : "border-gray-700 text-gray-500 hover:border-gray-500 hover:text-gray-300"
              }`}>
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Notes grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map((i) => (
            <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl h-40 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Create card */}
          <Link to="/note/new"
            className="border-2 border-dashed border-gray-800 hover:border-violet-600 rounded-2xl flex flex-col items-center justify-center gap-3 min-h-[160px] text-gray-600 hover:text-violet-400 transition-all group">
            <div className="w-10 h-10 rounded-full border-2 border-dashed border-current flex items-center justify-center text-xl group-hover:scale-110 transition-transform">+</div>
            <span className="text-sm font-medium">New note</span>
          </Link>

          {filtered.map((note) => {
            const title = note.title || "Untitled";
            const html = note.content?.html || (typeof note.content === "string" ? note.content : "");
            const preview = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 140) || "Empty note…";
            const time = note.updated_at || note.updatedAt || note.savedAt || note.created_at;

            return (
              <div key={note.id} className="relative group">
                <Link to={`/note/edit/${note.id}`}
                  className="block bg-gray-900 hover:bg-gray-800 p-5 rounded-2xl border border-gray-800 hover:border-violet-600 transition-all duration-200 min-h-[160px]">
                  {/* Top accent line */}
                  <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-violet-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  <h3 className="text-sm font-semibold text-white mb-2 truncate">{title}</h3>
                  <p className="text-gray-500 text-xs leading-relaxed mb-4 line-clamp-4">{preview}</p>

                  <div className="flex items-center justify-between flex-wrap gap-2 mt-auto">
                    <div className="flex gap-1 flex-wrap">
                      {(note.tags || []).slice(0, 2).map((t) => (
                        <span key={t} className="text-xs bg-violet-950 text-violet-400 border border-violet-900 px-2 py-0.5 rounded-full">
                          #{t}
                        </span>
                      ))}
                    </div>
                    <span className="text-gray-700 text-xs font-mono">{time ? timeSince(time) : ""}</span>
                  </div>
                </Link>

                {/* Actions */}
                <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={(e) => deleteNote(note.id, e)}
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-gray-800 hover:bg-red-900 text-gray-500 hover:text-red-400 text-xs transition border border-gray-700 hover:border-red-800">
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-20">
          <div className="text-5xl mb-4 opacity-20">📭</div>
          <div className="text-gray-600 text-sm">
            {search ? `No notes match "${search}"` : "No notes yet — create your first one!"}
          </div>
        </div>
      )}
    </Layout>
  );
}