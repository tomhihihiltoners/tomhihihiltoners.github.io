"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import type { Artwork } from "@/lib/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function AdminDashboard() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [workingId, setWorkingId] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const response = await fetch("/api/admin/artworks", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Не удалось загрузить каталог.");
      setArtworks(result.artworks);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Не удалось загрузить каталог.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function signOut() {
    const supabase = await createSupabaseBrowserClient();
    await supabase.auth.signOut();
    window.location.assign("/admin/login");
  }

  async function removeArtwork(artwork: Artwork) {
    if (!window.confirm(`Удалить «${artwork.title}» и все её фотографии?`)) return;
    setWorkingId(artwork.id);
    try {
      const response = await fetch(`/api/admin/artworks/${artwork.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Не удалось удалить работу.");
      setArtworks((current) => current.filter((item) => item.id !== artwork.id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Не удалось удалить работу.");
    } finally {
      setWorkingId("");
    }
  }

  async function downloadQr(artwork: Artwork) {
    setWorkingId(artwork.id);
    setError("");
    try {
      const url = `${window.location.origin}/artwork/${artwork.slug}`;
      const dataUrl = await QRCode.toDataURL(url, { width: 900, margin: 2, errorCorrectionLevel: "H", color: { dark: "#242621", light: "#f3f1eb" } });
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `qr-${artwork.slug}.png`;
      link.click();
    } catch (qrError) {
      setError(qrError instanceof Error ? qrError.message : "Не удалось создать QR-код.");
    } finally {
      setWorkingId("");
    }
  }

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <Link href="/" className="admin-brand">ТИХАЯ ГЕОГРАФИЯ <span>/ РЕДАКТОР</span></Link>
        <button type="button" className="admin-signout" onClick={signOut}>Выйти ↗</button>
      </header>
      <section className="admin-content">
        <div className="admin-heading">
          <div><span className="admin-eyebrow">КОНТЕНТ ВЫСТАВКИ</span><h1>Работы <sup>{String(artworks.length).padStart(2, "0")}</sup></h1></div>
          <Link className="admin-primary-button admin-create" href="/admin/new">Добавить работу <span>＋</span></Link>
        </div>
        {error && <p className="admin-alert" role="alert">{error}</p>}
        {loading ? <p className="admin-muted">Загружаем каталог…</p> : artworks.length === 0 ? (
          <div className="admin-empty">Работ пока нет. Добавьте первую фотографию в каталог.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>РАБОТА</th><th>АВТОР</th><th>ДАТА</th><th>СТАТУС</th><th>ДЕЙСТВИЯ</th></tr></thead>
              <tbody>
                {artworks.map((artwork) => (
                  <tr key={artwork.id}>
                    <td><strong>{artwork.title}</strong><small>/{artwork.slug}</small></td>
                    <td>{artwork.artist_name}</td>
                    <td>{new Intl.DateTimeFormat("ru-RU", { month: "short", year: "numeric" }).format(new Date(artwork.created_year, artwork.created_month - 1, 1))}</td>
                    <td><span className={artwork.published ? "status-published" : "status-draft"}>{artwork.published ? "Опубликована" : "Черновик"}</span></td>
                    <td className="admin-actions">
                      <Link href={`/admin/${artwork.id}`}>Изменить</Link>
                      {artwork.published && <button type="button" disabled={workingId === artwork.id} onClick={() => void downloadQr(artwork)}>QR ↓</button>}
                      <button type="button" disabled={workingId === artwork.id} onClick={() => void removeArtwork(artwork)}>Удалить</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="admin-footnote">Публичными становятся только опубликованные работы. QR-код ведёт на постоянную страницу фотографии.</p>
      </section>
    </main>
  );
}
