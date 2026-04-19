import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import CodeExecution from "../extensions/CodeExecution";

export default function ViewNote() {
  const { id } = useParams();
  const [content, setContent] = useState(null);

  const editor = useEditor({
    extensions: [StarterKit, CodeExecution],
    content: content,
    editable: false,
  });

  useEffect(() => {
    fetch(`http://localhost:5000/notes/${id}`)
      .then(res => res.json())
      .then(data => setContent(data.content));
  }, [id]);

  if (!editor) return null;

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <EditorContent editor={editor} />
    </div>
  );
}