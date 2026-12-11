"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { Artwork, ArtworkInput, ArtworkImage } from "@/lib/types";

type Draft = {
  title: string;
  slug: string;
  artist_name: string;
  created_month: number;
  created_year: number;
  commentary: string;
  telegram_url: string;
  telegram_chat_id: string;
  published: boolean;
  images: Array<Pick<ArtworkImage, "image_url" | "storage_path" | "alt_text" | "sort_order">>;
};

const blankDraft: Draft = {
  title: "",
  slug: "",
  artist_name: "",
  created_month: new Date().getMonth() + 1,
  created_year: new Date().getFullYear(),
  commentary: "",
  telegram_url: "",
  telegram_chat_id: "",
  published: false,
  images: [],
};
const months = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];

async function readApiResponse(response: Response): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error(`Сервер вернул некорректный ответ (HTTP ${response.status}).`);
  }
  if (!body || typeof body !== "object") {
    throw new Error(`Сервер вернул некорректный ответ (HTTP ${response.status}).`);
  }
  const result = body as Record<string, unknown>;
  if (!response.ok) {
    throw new Error(typeof result.error === "string" ? result.error : `Ошибка сервера (HTTP ${response.status}).`);
  }
  return result;
}

export default function ArtworkEditor({ artworkId }: { artworkId?: string }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(blankDraft);
  const [loading, setLoading] = useState(!!artworkId);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!artworkId) return;
    let active = true;
    void fetch(`/api/admin/artworks/${artworkId}`, { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Не удалось загрузить работу.");
        const item = result.artwork as Artwork;
        if (active) setDraft({
          title: item.title, slug: item.slug, artist_name: item.artist_name,
          created_month: item.created_month, created_year: item.created_year,
          commentary: item.commentary, telegram_url: item.telegram_url,
          telegram_chat_id: item.telegram_chat_id ?? "", published: item.published,
          images: [...(item.images ?? [])].sort((a, b) => a.sort_order - b.sort_order)
            .map(({ image_url, storage_path, alt_text, sort_order }) => ({ image_url, storage_path, alt_text, sort_order })),
        });
      })
      .catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : "Не удалось загрузить работу."))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [artworkId]);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function uploadFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    if (draft.images.length + files.length > 20) {
      setError("К одной работе можно добавить не более 20 изображений.");
      return;
    }
    setError("");
    setSuccess("");
    setUploading(true);
    try {
      const results = await Promise.allSettled(files.map(async (file) => {
        const response = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contentType: file.type, size: file.size }),
        });
        const result = await readApiResponse(response);
        if (typeof result.token !== "string" || typeof result.storage_path !== "string" || typeof result.image_url !== "string") {
          throw new Error("Сервер не выдал данные для загрузки фотографии.");
        }

        const supabase = await createSupabaseBrowserClient();
        const { error: uploadError } = await supabase.storage.from("artwork-images").uploadToSignedUrl(
          result.storage_path,
          result.token,
          file,
          { contentType: file.type, cacheControl: "31536000" },
        );
        if (uploadError) throw new Error(uploadError.message);
        return { image_url: result.image_url, storage_path: result.storage_path, alt_text: "", sort_order: 0 };
      }));
      const uploads = results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
      if (uploads.length) {
        setDraft((current) => ({ ...current, images: [...current.images, ...uploads].map((image, index) => ({ ...image, sort_order: index })) }));
      }
      const failures = results.flatMap((result, index) => result.status === "rejected"
        ? [`${files[index].name}: ${result.reason instanceof Error ? result.reason.message : "не удалось загрузить."}`]
        : []);
      if (failures.length) setError(failures.join(" "));
      else setSuccess(uploads.length === 1 ? "Фотография загружена. Не забудьте сохранить работу." : "Фотографии загружены. Не забудьте сохранить работу.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Не удалось загрузить фотографии.");
    } finally {
      setUploading(false);
    }
  }

  function addImageFromUrl() {
    setError("");
    setSuccess("");
    if (uploading || saving) return;
    if (draft.images.length >= 20) {
      setError("К одной работе можно добавить не более 20 изображений.");
      return;
    }

    let url: URL;
    try {
      url = new URL(imageUrl.trim());
    } catch {
      setError("Введите прямую HTTPS-ссылку на изображение.");
      return;
    }
    if (url.protocol !== "https:" || !url.hostname || url.username || url.password) {
      setError("Введите прямую HTTPS-ссылку на изображение.");
      return;
    }

    setDraft((current) => ({
      ...current,
      images: [...current.images, {
        image_url: url.toString(),
        storage_path: null,
        alt_text: "",
        sort_order: current.images.length,
      }],
    }));
    setImageUrl("");
  }

  function setImageAlt(index: number, alt_text: string) {
    setDraft((current) => ({ ...current, images: current.images.map((image, i) => i === index ? { ...image, alt_text } : image) }));
  }

  function moveImage(index: number, direction: number) {
    const target = index + direction;
    if (target < 0 || target >= draft.images.length) return;
    setDraft((current) => {
      const images = [...current.images];
      [images[index], images[target]] = [images[target], images[index]];
      return { ...current, images: images.map((image, i) => ({ ...image, sort_order: i })) };
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    const payload: ArtworkInput = {
      ...draft,
      ...(draft.slug.trim() ? { slug: draft.slug.trim() } : {}),
      images: draft.images.map((image, index) => ({ ...image, sort_order: index })),
    };
    try {
      const response = await fetch(artworkId ? `/api/admin/artworks/${artworkId}` : "/api/admin/artworks", {
        method: artworkId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await readApiResponse(response);
      if (!artworkId && result.id) {
        router.replace(`/admin/${String(result.id)}`);
        return;
      }
      setSuccess("Изменения сохранены.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Не удалось сохранить работу.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <main className="admin-page"><div className="admin-content"><p>Загружаем редактор…</p></div></main>;

  if (preview) {
    return (
      <main className="admin-preview">
        <div className="preview-toolbar"><span>ПРЕДПРОСМОТР · ВИД КАТАЛОГА</span><button type="button" onClick={() => setPreview(false)}>Вернуться к редактированию ×</button></div>
        <div className="preview-article">
          <span className="admin-eyebrow">РАБОТА · {draft.slug || "АДРЕС БУДЕТ СОЗДАН АВТОМАТИЧЕСКИ"}</span>
          <h1>{draft.title || "Название фотографии"}</h1>
          <p className="preview-artist">{draft.artist_name || "Имя автора"}</p>
          {draft.images[0] && <img className="preview-image" src={draft.images[0].image_url} alt={draft.images[0].alt_text || draft.title} />}
          <div className="preview-story">
            <span>СЛОВА АВТОРА · {months[draft.created_month - 1]} {draft.created_year}</span>
            <p>{draft.commentary || "Комментарий автора появится здесь."}</p>
          </div>
          {draft.telegram_url && <a className="telegram-link" href={draft.telegram_url} target="_blank" rel="noreferrer">Больше от автора в Telegram ↗</a>}
        </div>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <Link href="/admin" className="admin-brand">ТИХАЯ ГЕОГРАФИЯ <span>/ РЕДАКТОР</span></Link>
        <Link href="/admin" className="admin-signout">← К каталогу</Link>
      </header>
      <section className="admin-content editor-content">
        <div className="admin-heading">
          <div><span className="admin-eyebrow">{artworkId ? "РЕДАКТИРОВАНИЕ" : "НОВАЯ РАБОТА"}</span><h1>{draft.title || "Фотография"}</h1></div>
          <button className="admin-secondary-button" type="button" onClick={() => setPreview(true)}>Предпросмотр ↗</button>
        </div>
        {error && <p className="admin-alert" role="alert">{error}</p>}
        {success && <p className="admin-success" role="status">{success}</p>}
        <form className="editor-form" onSubmit={save}>
          <section className="editor-section">
            <h2>Работа и автор</h2>
            <div className="editor-fields two-cols">
              <label>Название фотографии<input required maxLength={180} value={draft.title} onChange={(event) => update("title", event.target.value)} placeholder="Например, Последний свет" /></label>
              <label>Имя автора<input required maxLength={180} value={draft.artist_name} onChange={(event) => update("artist_name", event.target.value)} placeholder="Имя и фамилия" /></label>
              <label>Адрес страницы <span className="field-note">Например: posledniy-svet</span><input pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={draft.slug} onChange={(event) => update("slug", event.target.value)} placeholder="Создадим из названия, если оставить пустым" /></label>
              <div className="date-fields">
                <label>Месяц<select value={draft.created_month} onChange={(event) => update("created_month", Number(event.target.value))}>{months.map((month, index) => <option value={index + 1} key={month}>{month}</option>)}</select></label>
                <label>Год<input type="number" min={1900} max={2100} required value={draft.created_year} onChange={(event) => update("created_year", Number(event.target.value))} /></label>
              </div>
            </div>
            <label className="editor-label">Комментарий автора<textarea rows={6} maxLength={10000} value={draft.commentary} onChange={(event) => update("commentary", event.target.value)} placeholder="История создания или личный комментарий к фотографии" /></label>
          </section>

          <section className="editor-section">
            <div className="editor-section-heading"><div><h2>Фотографии</h2><p>До 20 изображений · для файлов: JPG, PNG, WebP или AVIF, до 15 МБ каждое</p></div>
              <label className={`upload-button ${uploading || saving ? "disabled" : ""}`}>{uploading ? "Загрузка…" : "＋ Загрузить"}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={uploading || saving} onChange={(event) => void uploadFiles(event)} /></label>
            </div>
            <div className="image-url-entry">
              <label htmlFor="image-url">Или добавьте по ссылке
                <span>Прямая публичная HTTPS-ссылка; внешний сайт будет отдавать фото посетителям</span>
                <input
                  id="image-url"
                  type="url"
                  inputMode="url"
                  maxLength={2048}
                  value={imageUrl}
                  placeholder="https://example.com/photo.jpg"
                  disabled={uploading || saving || draft.images.length >= 20}
                  onChange={(event) => setImageUrl(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addImageFromUrl();
                    }
                  }}
                />
              </label>
              <button
                type="button"
                className="admin-secondary-button image-url-button"
                disabled={uploading || saving || draft.images.length >= 20}
                onClick={addImageFromUrl}
              >
                Добавить ссылку
              </button>
            </div>
            {draft.images.length === 0 ? <div className="upload-empty">Добавьте фотографии — они будут показаны в этом порядке.</div> : (
              <div className="editor-images">
                {draft.images.map((image, index) => (
                  <div className="editor-image" key={`${image.storage_path ?? image.image_url}-${index}`}>
                    <img src={image.image_url} alt={image.alt_text || `Фотография ${index + 1}`} />
                    <div className="editor-image-tools">
                      <span>КАДР {String(index + 1).padStart(2, "0")}</span>
                      <div><button type="button" aria-label="Переместить выше" disabled={index === 0} onClick={() => moveImage(index, -1)}>↑</button><button type="button" aria-label="Переместить ниже" disabled={index === draft.images.length - 1} onClick={() => moveImage(index, 1)}>↓</button><button type="button" onClick={() => update("images", draft.images.filter((_, i) => i !== index).map((item, i) => ({ ...item, sort_order: i })))}>Удалить</button></div>
                    </div>
                    <input aria-label={`Описание фотографии ${index + 1}`} maxLength={300} value={image.alt_text} onChange={(event) => setImageAlt(index, event.target.value)} placeholder="Описание фотографии для доступности" />
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="editor-section">
            <h2>Связь с автором</h2>
            <div className="editor-fields two-cols">
              <label>Telegram автора <span className="field-note">Публичная ссылка на канал или профиль</span><input type="url" pattern="https://t\.me/.+" value={draft.telegram_url} onChange={(event) => update("telegram_url", event.target.value)} placeholder="https://t.me/username" /></label>
              <label>Telegram ID получателя <span className="field-note">Скрыто от посетителей · чат/группа бота</span><input required value={draft.telegram_chat_id} onChange={(event) => update("telegram_chat_id", event.target.value)} placeholder="Например: -1001234567890" /></label>
            </div>
          </section>

          <section className="editor-publish">
            <label className="publish-toggle"><input type="checkbox" checked={draft.published} onChange={(event) => update("published", event.target.checked)} /><span><strong>Опубликовать работу</strong><small>Опубликованная фотография появится в публичном каталоге.</small></span></label>
            <button type="submit" className="admin-primary-button" disabled={saving || uploading}>{saving ? "Сохраняем…" : "Сохранить"} <span>↗</span></button>
          </section>
        </form>
      </section>
    </main>
  );
}
