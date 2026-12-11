"use client";

import { FormEvent, useState } from "react";
import { useEffect } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function AdminLoginPage() {
  const [setupRequired, setSetupRequired] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setSetupRequired(new URLSearchParams(window.location.search).has("setup"));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const supabase = await createSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      const next = new URLSearchParams(window.location.search).get("next");
      window.location.assign(next?.startsWith("/admin") && next !== "/admin/login" ? next : "/admin");
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Не удалось выполнить вход.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-login-page">
      <a className="admin-login-back" href="/">← На сайт выставки</a>
      <section className="login-panel">
        <span className="admin-eyebrow">ТИХАЯ ГЕОГРАФИЯ · УПРАВЛЕНИЕ</span>
        <h1>Вход<br /><em>для редактора</em></h1>
        {setupRequired && (
          <p className="admin-alert">Доступ появится после настройки Supabase и ADMIN_EMAIL в переменных окружения.</p>
        )}
        <form onSubmit={submit}>
          <label>Email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label>Пароль<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          {error && <p className="admin-alert" role="alert">{error}</p>}
          <button className="admin-primary-button" disabled={loading}>{loading ? "Входим…" : "Войти"} <span>↗</span></button>
        </form>
        <p className="login-hint">Учетную запись администратора создайте в панели Supabase. Самостоятельная регистрация отключена.</p>
      </section>
    </main>
  );
}
