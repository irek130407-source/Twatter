import React, { useState } from "react";
import "./AuthPage.scss"

async function loginRequest(body) {
  const base = document.querySelector("meta[name=api]")?.content || "";
  const res = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.user || !data.accessToken || !data.refreshToken) {
    throw new Error(data?.error || "Такой учетной записи не существует");
  }
  const tokens = { accessToken: data.accessToken, refreshToken: data.refreshToken };
  sessionStorage.setItem(`tvabuga:${base}`, JSON.stringify(tokens));
  return data;
}

export default function AuthPage({ onLogin, tell } = {}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const show = tell || setError;

  const fields = [
    { name: "login", label: "Логин", autoComplete: "username" },
    { name: "password", label: "Пароль", type: "password", minLength: 6, autoComplete: "current-password" },
  ];

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const f = Object.fromEntries(new FormData(e.target));

    setBusy(true);
    try {
      const data = await loginRequest({ login: f.login.trim(), password: f.password });
      if (onLogin) return onLogin(data.user, data);
      location.hash = "feed";
      location.reload();
    } catch (err) {
      show(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="auth">
      <h2>Вход в Твабугу</h2>
      <form onSubmit={onSubmit}>
        {fields.map(({ label, ...props }) => (
          <label key={props.name}>
            {label}
            <input {...props} autoCapitalize="none" required />
          </label>
        ))}
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className="primary">Войти</button>
      </form>
      <a href="#register">Зарегистрироваться</a>
    </article>
  );
}
 