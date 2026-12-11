import Image from "next/image";
import Link from "next/link";
import { getPublishedArtworks, monthYear } from "@/lib/artworks";
import { isOptimizableImageUrl } from "@/lib/image-url";

export const revalidate = 60;

export default async function HomePage() {
  const result = await getPublishedArtworks();
  const isConfigured = result !== null;
  const artworks = result ?? [];

  return (
    <main>
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="Тихая география — главная">
          тихая география<span> / фото-выставка</span>
        </Link>
        <a className="header-link" href="#works">Смотреть работы <span aria-hidden="true">↘</span></a>
      </header>

      <section className="hero">
        <div className="hero-index">ЦИФРОВОЙ КАТАЛОГ · 2026</div>
        <h1>Тихая<br /><em>география</em></h1>
        <div className="hero-bottom">
          <p>Фотографии о месте, времени<br className="desktop-break" /> и том, что остаётся между ними.</p>
          <span className="hero-count">{String(artworks.length).padStart(2, "0")} РАБОТ</span>
        </div>
      </section>

      <section className="catalog" id="works" aria-label="Фотографии выставки">
        <div className="section-rule">
          <span>ИЗБРАННОЕ</span>
          <span>КАТАЛОГ · {String(artworks.length).padStart(2, "0")}</span>
        </div>
        {!isConfigured ? (
          <div className="empty-catalog">
            <p>Каталог скоро откроется.</p>
            <span>Подключение выставки настраивается.</span>
          </div>
        ) : artworks.length ? (
          <div className="artwork-grid">
            {artworks.map((artwork, index) => {
              const cover = [...(artwork.images ?? [])].sort((a, b) => a.sort_order - b.sort_order)[0];
              return (
                <article className={`artwork-card artwork-card-${index % 4}`} key={artwork.id}>
                  <Link href={`/artwork/${artwork.slug}`} className="artwork-link">
                    <div className="artwork-image-wrap">
                      {cover ? (
                        <Image
                          src={cover.image_url}
                          alt={cover.alt_text || artwork.title}
                          width={1400}
                          height={1000}
                          sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 40vw"
                          className="artwork-image"
                          priority={index < 2}
                          unoptimized={!isOptimizableImageUrl(cover.image_url)}
                        />
                      ) : (
                        <div className="image-placeholder">Изображение скоро появится</div>
                      )}
                      <span className="image-number">{String(index + 1).padStart(2, "0")}</span>
                      <span className="image-open" aria-hidden="true">↗</span>
                    </div>
                    <div className="artwork-caption">
                      <div>
                        <h2>{artwork.title}</h2>
                        <p>{artwork.artist_name}</p>
                      </div>
                      <span>{monthYear(artwork.created_month, artwork.created_year)}</span>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-catalog">
            <p>Каталог собирается.</p>
            <span>Новые фотографии появятся здесь совсем скоро.</span>
          </div>
        )}
      </section>

      <footer className="site-footer">
        <span>ТИХАЯ ГЕОГРАФИЯ · ФОТО-ВЫСТАВКА</span>
        <span>ЦИФРОВАЯ ВЫСТАВКА</span>
      </footer>
    </main>
  );
}
