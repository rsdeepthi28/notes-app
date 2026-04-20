import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import { useAuth } from "../context/AuthContext";
import { useApi } from "../hooks/useApi";
import CodeExecution from "../extensions/CodeExecutionComponent";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function NotePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { apiFetch } = useApi();

  const [noteId, setNoteId]         = useState(id || null);
  const [title, setTitle]           = useState("");
  const [tags, setTags]             = useState([]);
  const [tagInput, setTagInput]     = useState("");
  const [saveStatus, setSaveStatus] = useState("unsaved");
  const [showShare, setShowShare]   = useState(false);
  const [shareEmail, setShareEmail] = useState("");
  const [shareUrl, setShareUrl]     = useState("");
  const [isPublic, setIsPublic]     = useState(false);
  const [shareMsg, setShareMsg]     = useState("");
  const [collaborators, setCollaborators] = useState([]);
  const editorReady = useRef(false);

  const editor = useEditor({
    extensions: [StarterKit, Underline, Highlight, CodeExecution],
    content: "<p></p>",
    editorProps: {
      attributes: {
        class: "prose prose-invert prose-sm max-w-none focus:outline-none min-h-[400px] text-gray-200 leading-relaxed",
      },
    },
    onUpdate: () => { setSaveStatus("unsaved"); },
  });

  // Load note
  useEffect(() => {
    if (!id || !editor || editorReady.current) return;

    // 1. Load from localStorage immediately
    const local = JSON.parse(localStorage.getItem("cn_notes") || "[]");
    const localNote = local.find((n) => n.id === id);
    if (localNote) {
      setTitle(localNote.title || "");
      setTags(localNote.tags || []);
      editor.commands.setContent(localNote.content?.html || "<p></p>");
      setSaveStatus("saved");
      editorReady.current = true;
    }

    // 2. Try to sync from backend
    apiFetch(`/notes/${id}`)
      .then((data) => {
        setTitle(data.title || "");
        setTags(data.tags || []);
        setIsPublic(data.is_public || false);
        setCollaborators(data.collaborators || []);
        if (data.content?.html) {
          editor.commands.setContent(data.content.html);
        }
        setSaveStatus("saved");
        editorReady.current = true;
      })
      .catch(() => {
        // Fine — using local version
        if (!localNote) setSaveStatus("error");
      });
  }, [id, editor]);

  // Save function — localStorage first, backend second
  async function saveNote() {
    if (!editor) return;
    setSaveStatus("saving");

    const html = editor.getHTML();
    const noteTitle = title.trim() || "Untitled";
    const savedAt = new Date().toISOString();
    const content = { html };

    // Always save to localStorage immediately
    const local = JSON.parse(localStorage.getItem("cn_notes") || "[]");
    const existingIdx = local.findIndex((n) => n.id === noteId);
    const noteObj = {
      id: noteId || `local-${Date.now()}`,
      title: noteTitle,
      content,
      tags,
      savedAt,
      updatedAt: savedAt,
    };
    if (!noteId) setNoteId(noteObj.id);
    if (existingIdx >= 0) local[existingIdx] = noteObj;
    else local.unshift(noteObj);
    localStorage.setItem("cn_notes", JSON.stringify(local));

    // Then try backend
    try {
      if (noteId && !noteId.startsWith("local-")) {
        await apiFetch(`/notes/${noteId}`, {
          method: "PUT",
          body: JSON.stringify({ title: noteTitle, content, tags, is_public: isPublic }),
        });
      } else if (!noteId || noteId.startsWith("local-")) {
        const data = await apiFetch("/notes", {
          method: "POST",
          body: JSON.stringify({ title: noteTitle, content, tags }),
        });
        // Update localStorage entry with real backend ID
        const updatedLocal = JSON.parse(localStorage.getItem("cn_notes") || "[]");
        const idx = updatedLocal.findIndex((n) => n.id === noteObj.id);
        if (idx >= 0) { updatedLocal[idx].id = data.id; }
        localStorage.setItem("cn_notes", JSON.stringify(updatedLocal));
        setNoteId(data.id);
        window.history.replaceState(null, "", `/note/edit/${data.id}`);
      }
      setSaveStatus("saved");
    } catch {
      setSaveStatus("saved"); // saved locally at least
    }
  }

  // Auto-save every 20s
  useEffect(() => {
    const t = setInterval(() => {
      if (saveStatus === "unsaved") saveNote();
    }, 20000);
    return () => clearInterval(t);
  }, [saveStatus, noteId, editor, title, tags]);

  // Tags
  function addTag(e) {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      const tag = tagInput.trim().replace(/,/g, "").toLowerCase();
      if (!tags.includes(tag)) setTags((p) => [...p, tag]);
      setTagInput("");
    }
  }

  // Share
  async function handleShare() {
    if (!noteId || noteId.startsWith("local-")) {
      await saveNote();
    }
    setShareMsg("");
    try {
      const data = await apiFetch(`/notes/${noteId}/share`, {
        method: "POST",
        body: JSON.stringify({
          email: shareEmail || undefined,
          is_public: isPublic,
        }),
      });
      setShareUrl(data.shareUrl || "");
      setCollaborators(data.collaborators || []);
      setIsPublic(data.is_public);
      setShareEmail("");
      setShareMsg(shareEmail ? `✅ Invited ${shareEmail}` : "✅ Settings saved");
    } catch (err) {
      setShareMsg(`❌ ${err.message}`);
    }
  }

  function insertCodeBlock() {
    editor?.chain().focus().insertContent({ type: "codeExecution" }).run();
  }

  const Btn = ({ onClick, label, active }) => (
    <button onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-all ${
        active ? "bg-violet-700 border-violet-500 text-white"
               : "bg-gray-800 border-gray-700 text-gray-400 hover:text-white hover:border-gray-600"
      }`}>
      {label}
    </button>
  );

  const statusMap = {
    unsaved: { text: "Unsaved",     dot: "bg-yellow-400" },
    saving:  { text: "Saving…",     dot: "bg-yellow-400 animate-pulse" },
    saved:   { text: "Saved ✓",     dot: "bg-green-400" },
    error:   { text: "Local only",  dot: "bg-orange-400" },
  };
  const status = statusMap[saveStatus];

  if (!editor) return null;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">

        {/* Topbar */}
        <div className="flex items-center gap-3 mb-8 flex-wrap">
          <button onClick={() => navigate("/")}
            className="text-gray-600 hover:text-gray-300 text-sm transition flex items-center gap-1">
            ← Back
          </button>

          <div className="flex items-center gap-2 ml-auto">
            <span className={`w-2 h-2 rounded-full ${status.dot}`} />
            <span className="text-xs text-gray-500 font-mono">{status.text}</span>
          </div>

          <button onClick={() => setShowShare(true)}
            className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:border-violet-600 hover:text-violet-400 transition">
            🔗 Share
          </button>

          <button onClick={saveNote}
            className="text-xs px-4 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-semibold transition shadow-lg shadow-violet-900/30">
            💾 Save
          </button>
        </div>

        {/* Title */}
        <input type="text" placeholder="Untitled note…" value={title}
          onChange={(e) => { setTitle(e.target.value); setSaveStatus("unsaved"); }}
          className="w-full bg-transparent text-4xl font-bold text-white placeholder-gray-800 outline-none mb-3 tracking-tight" />

        {/* Tags row */}
        <div className="flex items-center gap-2 flex-wrap mb-6 min-h-[28px]">
          {tags.map((tag) => (
            <span key={tag}
              className="text-xs bg-violet-950 text-violet-400 border border-violet-900 px-2.5 py-1 rounded-full flex items-center gap-1.5">
              #{tag}
              <button onClick={() => setTags((p) => p.filter((t) => t !== tag))}
                className="text-violet-600 hover:text-red-400 transition leading-none">×</button>
            </span>
          ))}
          <input value={tagInput} onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={addTag} placeholder={tags.length === 0 ? "Add tags (press Enter)…" : "Add tag…"}
            className="bg-transparent text-xs text-gray-500 placeholder-gray-700 outline-none font-mono flex-1 min-w-[120px]" />
        </div>

        <div className="h-px bg-gray-800 mb-5" />

        {/* Toolbar */}
        <div className="flex flex-wrap gap-2 mb-5">
          <Btn onClick={() => editor.chain().focus().toggleBold().run()} label="Bold" active={editor.isActive("bold")} />
          <Btn onClick={() => editor.chain().focus().toggleItalic().run()} label="Italic" active={editor.isActive("italic")} />
          <Btn onClick={() => editor.chain().focus().toggleUnderline().run()} label="Underline" active={editor.isActive("underline")} />
          <Btn onClick={() => editor.chain().focus().toggleHighlight().run()} label="Highlight" active={editor.isActive("highlight")} />
          <div className="w-px bg-gray-800 mx-1" />
          <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} label="H2" active={editor.isActive("heading", { level: 2 })} />
          <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} label="H3" active={editor.isActive("heading", { level: 3 })} />
          <Btn onClick={() => editor.chain().focus().toggleBulletList().run()} label="• List" active={editor.isActive("bulletList")} />
          <Btn onClick={() => editor.chain().focus().toggleOrderedList().run()} label="1. List" active={editor.isActive("orderedList")} />
          <div className="w-px bg-gray-800 mx-1" />
          <button onClick={insertCodeBlock}
            className="px-3 py-1.5 rounded-lg text-xs font-mono border border-green-900 text-green-500 bg-green-950/40 hover:bg-green-950 transition">
            ⟨/⟩ Code Block
          </button>
        </div>

        {/* Editor */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 min-h-[400px]">
          <EditorContent editor={editor} />
        </div>

        <p className="text-xs text-gray-700 mt-3 font-mono text-center">
          Place cursor anywhere → ⟨/⟩ Code Block to insert runnable code inline
        </p>
      </div>

      {/* Share modal */}
      {showShare && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 px-4"
          onClick={(e) => e.target === e.currentTarget && setShowShare(false)}>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-semibold text-white">Share Note</h3>
              <button onClick={() => setShowShare(false)} className="text-gray-600 hover:text-gray-300 text-lg leading-none">✕</button>
            </div>

            {/* Public toggle */}
            <div className="flex items-center justify-between bg-gray-800 rounded-xl p-4 mb-4 border border-gray-700">
              <div>
                <div className="text-sm font-medium text-white">Public link</div>
                <div className="text-xs text-gray-500 mt-0.5">Anyone with the link can view</div>
              </div>
              <button onClick={() => setIsPublic((p) => !p)}
                className={`w-12 h-6 rounded-full transition-all relative ${isPublic ? "bg-violet-600" : "bg-gray-700"}`}>
                <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow ${isPublic ? "left-7" : "left-1"}`} />
              </button>
            </div>

            {isPublic && shareUrl && (
              <div className="flex gap-2 mb-4">
                <input readOnly value={shareUrl}
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-xs font-mono text-gray-400 outline-none" />
                <button onClick={() => { navigator.clipboard.writeText(shareUrl); setShareMsg("✅ Copied!"); }}
                  className="px-3 py-2 bg-violet-700 hover:bg-violet-600 text-white text-xs rounded-lg transition">
                  Copy
                </button>
              </div>
            )}

            {/* Invite */}
            <div className="mb-4">
              <label className="block text-xs text-gray-500 mb-2">Invite collaborator by email</label>
              <div className="flex gap-2">
                <input type="email" value={shareEmail} onChange={(e) => setShareEmail(e.target.value)}
                  placeholder="colleague@example.com"
                  className="flex-1 bg-gray-800 border border-gray-700 focus:border-violet-600 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder-gray-600 outline-none transition font-mono" />
                <button onClick={handleShare}
                  className="px-4 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg transition font-semibold">
                  Invite
                </button>
              </div>
            </div>

            {collaborators.length > 0 && (
              <div className="mb-4">
                <div className="text-xs text-gray-600 uppercase tracking-widest mb-2">Collaborators</div>
                <div className="space-y-2">
                  {collaborators.map((c) => (
                    <div key={c.id} className="flex items-center gap-3 bg-gray-800 rounded-xl px-3 py-2">
                      <div className="w-7 h-7 rounded-full bg-violet-800 flex items-center justify-center text-white text-xs font-bold">
                        {c.name?.[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-white truncate">{c.name}</div>
                        <div className="text-xs text-gray-500 truncate">{c.email}</div>
                      </div>
                      <span className="text-xs text-gray-600 border border-gray-700 px-2 py-0.5 rounded">{c.role}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {shareMsg && <div className="text-xs text-center text-gray-400 mb-3">{shareMsg}</div>}

            <button onClick={handleShare}
              className="w-full bg-violet-600 hover:bg-violet-500 text-white py-2.5 rounded-xl text-sm font-semibold transition">
              Apply Settings
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}