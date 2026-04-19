import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import NotePage from "./pages/NotePage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ViewNote from "./pages/ViewNote";



function App() {
  return (
    <div className="h-screen bg-slate-900 text-gray-200">
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/note/:id" element={<NotePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/note/:id" element={<ViewNote />} />
      </Routes>
    </div>
  );
}

export default App;