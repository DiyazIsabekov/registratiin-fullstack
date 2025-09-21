import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminLogin.css";

const API_BASE_URL = "http://localhost:3001";

function AdminLogin() {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/admin/login`,
        credentials
      );

      localStorage.setItem("adminAuth", "true");

      // Перенаправляем в админ-панель
      navigate("/admin");
    } catch (error) {
      setError(error.response?.data?.error || "Ошибка при авторизации");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="admin_login_container">
      <div className="login_form_wrapper">
        <h1>Авторизация администратора</h1>
        <p className="login_description">
          Введите учетные данные для доступа к админ-панели
        </p>

        <form onSubmit={handleSubmit} className="login_form">
          <div className="form_group">
            <label htmlFor="username">Имя пользователя</label>
            <input
              type="text"
              id="username"
              name="username"
              value={credentials.username}
              onChange={handleChange}
              required
              placeholder="admin"
              className="form_input"
            />
          </div>

          <div className="form_group">
            <label htmlFor="password">Пароль</label>
            <input
              type="password"
              id="password"
              name="password"
              value={credentials.password}
              onChange={handleChange}
              required
              placeholder="Введите пароль"
              className="form_input"
            />
          </div>

          <button
            type="submit"
            className={`login_button ${isLoading ? "loading" : ""}`}
            disabled={isLoading}
          >
            {isLoading ? "Вход..." : "Войти"}
          </button>
        </form>

        {error && <div className="error_message">{error}</div>}

        <div className="login_info">
          <p>
            <strong>Тестовые данные:</strong>
          </p>
          <p>Имя пользователя: admin</p>
          <p>Пароль: admin123</p>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
