import { useState } from "react";
import axios from "axios";
import "./RegistrationForm.css";

const API_BASE_URL = "http://localhost:3001";

function RegistrationForm() {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    inn: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/register`,
        formData
      );

      setMessage(response.data.message);
      setIsSuccess(true);

      setFormData({
        fullName: "",
        phone: "",
        address: "",
        inn: "",
      });
    } catch (error) {
      setMessage(
        error.response?.data?.error || "Произошла ошибка при отправке формы"
      );
      setIsSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="registration_container">
      <div className="registration_form_wrapper">
        <h1>Форма регистрации</h1>
        <p className="form_description">
          Заполните все поля для завершения регистрации
        </p>

        <form onSubmit={handleSubmit} className="registration_form">
          <div className="form_group">
            <label htmlFor="fullName">ФИО *</label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
              placeholder="Введите ваше полное имя"
              className="form_input"
            />
          </div>

          <div className="form_group">
            <label htmlFor="phone">Телефон *</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              placeholder="Введите ваш телефон"
              className="form_input"
              maxLength="13"
            />
          </div>

          <div className="form_group">
            <label htmlFor="address">Адрес *</label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              placeholder="Введите ваш адрес"
              className="form_textarea"
              rows="3"
            />
          </div>

          <div className="form_group">
            <label htmlFor="inn">ИНН *</label>
            <input
              type="text"
              id="inn"
              name="inn"
              value={formData.inn}
              onChange={handleChange}
              required
              placeholder="123456789012"
              maxLength="14"
              pattern="[0-9]{14}"
              className="form_input"
            />
            <p className="form_help">ИНН должен содержать 14 цифр</p>
          </div>

          <button
            type="submit"
            className={`submit_button ${isSubmitting ? "loading" : ""}`}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Отправка..." : "Зарегистрироваться"}
          </button>
        </form>

        {message && (
          <div className={`message ${isSuccess ? "success" : "error"}`}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}

export default RegistrationForm;
