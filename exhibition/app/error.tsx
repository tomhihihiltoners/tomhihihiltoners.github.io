"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="error-page">
      <span className="admin-eyebrow">ТИХАЯ ГЕОГРАФИЯ</span>
      <h1>Каталог<br /><em>временно недоступен</em></h1>
      <p>Не удалось загрузить фотографии. Попробуйте обновить страницу чуть позже.</p>
      <button type="button" onClick={reset}>Попробовать ещё раз ↗</button>
    </main>
  );
}
