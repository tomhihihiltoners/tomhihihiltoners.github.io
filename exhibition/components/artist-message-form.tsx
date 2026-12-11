"use client";

import { FormEvent, useState } from "react";

export default function ArtistMessageForm({ slug, artistName }: { slug: string; artistName: string }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    const trimmed = message.trim();
    if (trimmed.length < 10 || trimmed.length > 2000) {
      setStatus({ kind: "error", text: "Сообщение должно содержать от 10 до 2000 символов." });
      return;
    }

    setSending(true);
    try {
      const response = await fetch(`/api/artworks/${encodeURIComponent(slug)}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), message: trimmed }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Не удалось отправить сообщение.");
      setStatus({ kind: "success", text: `Сообщение отправлено ${artistName}. Спасибо за ваш отклик.` });
      setName("");
      setMessage("");
    } catch (error) {
      setStatus({
        kind: "error",
        text: error instanceof Error ? error.message : "Не удалось отправить сообщение. Попробуйте позже.",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="message-form" onSubmit={submit}>
      <label>
        Ваше имя <span>НЕОБЯЗАТЕЛЬНО</span>
        <input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} placeholder="Как к вам обращаться" />
      </label>
      <label>
        Сообщение <span>ОТ 10 ДО 2000 СИМВОЛОВ</span>
        <textarea value={message} onChange={(event) => setMessage(event.target.value)} required minLength={10} maxLength={2000} rows={5} placeholder="Что вы почувствовали, увидев эту работу?" />
      </label>
      {status && <p className={`form-status ${status.kind}`} role="status">{status.text}</p>}
      <button className="submit-button" type="submit" disabled={sending}>
        {sending ? "Отправляем…" : "Отправить автору"} <span aria-hidden="true">↗</span>
      </button>
      <p className="privacy-note">Ваш отклик отправится напрямую автору через Telegram и не будет опубликован.</p>
    </form>
  );
}
