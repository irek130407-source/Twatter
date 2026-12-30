import { useState } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { authStorage } from "../shared/lib/storage/authStorage";
import { useAuth } from "../features/AuthProvider/context/AuthContext";
import "./AuthPage.scss";

export default function AuthPage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { setActualyUser } = useAuth();
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const body = Object.fromEntries(new FormData(e.currentTarget));

      const { data } = await axios.post(
        "/api/auth/login",
        body,
        { baseURL: import.meta.env.VITE_BASE_URL }
      );

      authStorage.setTokens(data);
      setActualyUser(data.user);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Неверная почта или пароль"
          : "Ошибка авторизации"
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <article className="auth">
        <h2>Вход в Твабугу</h2>

        <form onSubmit={onSubmit}>
          <label>
            Электронная почта
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
            />
          </label>

          <label>
            Пароль
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>

          {error && <p role="alert">{error}</p>}

          <button className="primary" disabled={busy}>
            {busy ? "Входим..." : "Войти"}
          </button>
        </form>

        <Link to="/register">Зарегистрироваться</Link>
      </article>
    </div>
  );
}
