import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminPanel.css";

const API_BASE_URL = "http://localhost:3001";

function AdminPanel() {
  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState({ totalRegistrations: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    // Проверяем авторизацию
    const isAuthenticated = localStorage.getItem("adminAuth");
    if (!isAuthenticated) {
      navigate("/admin/login");
      return;
    }

    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    try {
      const [registrationsResponse, statsResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/admin/registrations`),
        axios.get(`${API_BASE_URL}/api/admin/stats`),
      ]);

      setRegistrations(registrationsResponse.data);
      setStats(statsResponse.data);
    } catch (error) {
      setError("Ошибка при загрузке данных");
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminAuth");
    navigate("/admin/login");
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString("ru-RU");
  };

  if (isLoading) {
    return (
      <div className="admin_panel_container">
        <div className="loading">Загрузка данных...</div>
      </div>
    );
  }

  return (
    <div className="admin_panel_container">
      <div className="admin_header">
        <h1>Админ-панель</h1>
        <button onClick={handleLogout} className="logout_button">
          Выйти
        </button>
      </div>

      <div className="stats_section">
        <div className="stat_card">
          <h3>Общее количество регистраций</h3>
          <div className="stat_number">{stats.totalRegistrations}</div>
        </div>
      </div>

      {error && <div className="error_message">{error}</div>}

      <div className="registrations_section">
        <h2>Все регистрации</h2>

        {registrations.length === 0 ? (
          <div className="no_data">Нет зарегистрированных пользователей</div>
        ) : (
          <div className="registrations_table_container">
            <table className="registrations_table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>ФИО</th>
                  <th>Телефон</th>
                  <th>Адрес</th>
                  <th>ИНН</th>
                  <th>Дата регистрации</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((registration) => (
                  <tr key={registration.id}>
                    <td>{registration.id}</td>
                    <td>{registration.full_name}</td>
                    <td>{registration.phone}</td>
                    <td className="address_cell">{registration.address}</td>
                    <td className="inn_cell">{registration.inn}</td>
                    <td>{formatDate(registration.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="refresh_section">
        <button onClick={fetchData} className="refresh_button">
          Обновить данные
        </button>
      </div>
    </div>
  );
}

export default AdminPanel;
