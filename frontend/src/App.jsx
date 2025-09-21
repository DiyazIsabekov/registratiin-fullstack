import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import RegistrationForm from "./components/RegistrationForm";
import AdminPanel from "./components/AdminPanel";
import AdminLogin from "./components/AdminLogin";
import "./App.css";

function App() {
  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <div className="nav_container">
            <Link to="/" className="nav_link">
              Главная
            </Link>
            <Link to="/admin" className="nav_link">
              Админ-панель
            </Link>
          </div>
        </nav>

        <main className="main_content">
          <Routes>
            <Route path="/" element={<RegistrationForm />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminPanel />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
