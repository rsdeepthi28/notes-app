import Layout from "../components/Layout";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const notes = [
    { id: 1, title: "Binary Search Notes", updated: "2 hours ago" },
    { id: 2, title: "React Basics", updated: "Yesterday" },
    { id: 3, title: "System Design Prep", updated: "3 days ago" },
  ];

  return (
    <Layout>
      <h2 className="text-2xl font-semibold mb-6">My Notes</h2>

      <div className="grid grid-cols-3 gap-6">
        {notes.map((note) => (
          <Link
            key={note.id}
            to={`/note/${note.id}`}
            className="bg-gray-800 p-5 rounded-2xl shadow-lg hover:scale-[1.03] transition transform cursor-pointer"
          >
            <h3 className="text-lg font-semibold text-white">
              {note.title}
            </h3>
            <p className="text-gray-400 text-sm mt-2">
              Last edited {note.updated}
            </p>
          </Link>
        ))}
      </div>
    </Layout>
  );
}