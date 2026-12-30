import { useState } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { authStorage } from "../shared/lib/storage/authStorage";
import { useAuth } from "../features/AuthProvider/context/AuthContext";
import "../features/Auth/ui/RegisterForm.scss";

export default function AuthPage() {
  const [error, setError] = useState("");
  const { setActualyUser } = useAuth();
  const navigate = useNavigate();

  async function login(e) {
    e.preventDefault();
    setError("");

    try {
      const body = Object.fromEntries(new FormData(e.currentTarget));
      const { data } = await axios.post(
        "/api/auth/login", body,
        { baseURL: import.meta.env.VITE_BASE_URL }
      );

      authStorage.setTokens(data);
      setActualyUser(data.user);
      navigate("/");
    } catch (err) {
      setError(err.response?.status === 401
        ? "Неверная почта или пароль"
        : "Ошибка авторизации");
    }
  }

  return (
    <form className="register-form" onSubmit={login}>
      <h2>Вход в Твабугу</h2>

      <label>Электронная почта</label>
      <input name="email" type="email" required />

      <label>Пароль</label>
      <input name="password" type="password" required />

      {error && <p>{error}</p>}

      <button>Войти</button>
      <Link to="/register">Зарегистрироваться</Link>
    </form>
  );
}