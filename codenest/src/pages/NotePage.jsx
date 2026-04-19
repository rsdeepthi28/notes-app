import Layout from "../components/Layout";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import CodeExecution from "../extensions/CodeExecution";

export default function NotePage() {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Highlight,
      CodeExecution,
    ],
    content: `
      <p>Python is a programming language.</p>
      <p>Coding and typing in python is easier.</p>
      <p>Below is an example of a basic program in python:</p>
    `,
  });

  if (!editor) return null;

  /* 🔥 SAVE NOTE FUNCTION */
  const saveNote = async () => {
    try {
      const content = editor.getJSON();

      const res = await fetch("http://localhost:5000/notes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
      });

      const data = await res.json();

      // 🔥 redirect to shareable link
      window.location.href = `/note/${data.id}`;

    } catch (error) {
      console.error("Save failed", error);
      alert("Failed to save note");
    }
  };

  return (
    <Layout>
      <div className="space-y-4">

        {/* 🔥 SAVE BUTTON */}
        <button
          onClick={saveNote}
          className="bg-blue-500 px-4 py-2 rounded-lg text-white font-semibold"
        >
          💾 Save Note
        </button>

        {/* 🔥 Insert Code Block Button */}
        <button
          onClick={() =>
            editor.chain().focus().insertContent({
              type: "codeExecution",
            }).run()
          }
          className="bg-green-500 px-4 py-2 rounded-lg text-black font-semibold"
        >
          + Insert Code Block
        </button>

        <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">

          <div className="flex gap-2 mb-4 flex-wrap">

            <button
              onClick={() => editor.chain().focus().toggleBold().run()}
              className="px-3 py-1 bg-gray-700 rounded"
            >
              Bold
            </button>

            <button
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className="px-3 py-1 bg-gray-700 rounded"
            >
              Italic
            </button>

            <button
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className="px-3 py-1 bg-gray-700 rounded"
            >
              Bullet List
            </button>

            <button
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              className="px-3 py-1 bg-gray-700 rounded"
            >
              Numbered List
            </button>

            <button
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              className="px-3 py-1 bg-gray-700 rounded"
            >
              Underline
            </button>

            <button
              onClick={() => editor.chain().focus().toggleHighlight().run()}
              className="px-3 py-1 bg-gray-700 rounded"
            >
              Highlight
            </button>

          </div>

          <EditorContent editor={editor} />

        </div>

      </div>
    </Layout>
  );
}