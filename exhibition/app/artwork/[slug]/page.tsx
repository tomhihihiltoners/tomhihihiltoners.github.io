import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedArtwork, monthYear } from "@/lib/artworks";
import { isOptimizableImageUrl } from "@/lib/image-url";
import ArtworkGallery from "@/components/artwork-gallery";
import ArtistMessageForm from "@/components/artist-message-form";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const artwork = await getPublishedArtwork(slug);
  if (!artwork) return { title: "Работа не найдена" };
  return {
    title: `${artwork.title} — ${artwork.artist_name}`,
    description: artwork.commentary.slice(0, 160) || `Фотография «${artwork.title}» на выставке «Тихая география».`,
    openGraph: {
      title: `${artwork.title} — ${artwork.artist_name}`,
      description: artwork.commentary.slice(0, 160),
      images: artwork.images?.[0]?.image_url ? [artwork.images[0].image_url] : [],
      type: "article",
    },
  };
}

export default async function ArtworkPage({ params }: Props) {
  const { slug } = await params;
  const artwork = await getPublishedArtwork(slug);
  if (!artwork) notFound();

  const images = [...(artwork.images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  return (
    <main className="detail-page">
      <header className="site-header detail-header">
        <Link className="wordmark" href="/">тихая география<span> / фото-выставка</span></Link>
        <Link className="header-link" href="/">Все работы <span aria-hidden="true">↗</span></Link>
      </header>

      <article>
        <div className="detail-kicker">РАБОТА № {artwork.slug.toUpperCase()}</div>
        <div className="detail-title-row">
          <div>
            <h1>{artwork.title}</h1>
            <p className="detail-artist">{artwork.artist_name}</p>
          </div>
          <span className="detail-date">{monthYear(artwork.created_month, artwork.created_year)}</span>
        </div>

        {images.length > 1 ? (
          <ArtworkGallery title={artwork.title} images={images} />
        ) : images.length === 1 ? (
          <figure className="single-artwork-image">
            <Image
              src={images[0].image_url}
              alt={images[0].alt_text || artwork.title}
              width={2000}
              height={1400}
              sizes="100vw"
              priority
              unoptimized={!isOptimizableImageUrl(images[0].image_url)}
            />
            <figcaption>{images[0].alt_text || artwork.title}</figcaption>
          </figure>
        ) : (
          <div className="detail-placeholder">Фотография скоро появится</div>
        )}

        <div className="story-grid">
          <div className="story-label">СЛОВА АВТОРА</div>
          <div className="story-content">
            <p className="commentary">{artwork.commentary || "Автор пока не добавил комментарий к этой работе."}</p>
            {artwork.telegram_url && (
              <a className="telegram-link" href={artwork.telegram_url} target="_blank" rel="noreferrer">
                Больше от автора в Telegram <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>

        <section className="message-section" aria-labelledby="message-title">
          <div className="message-intro">
            <span className="section-eyebrow">ВАШЕ СЛОВО АВТОРУ</span>
            <h2 id="message-title">Откликнитесь<br /><em>на фотографию</em></h2>
            <p>Сообщение увидит только автор. Оно не появится на сайте.</p>
          </div>
          <ArtistMessageForm slug={artwork.slug} artistName={artwork.artist_name} />
        </section>
      </article>

      <footer className="site-footer detail-footer">
        <Link href="/">← К каталогу</Link>
        <span>ТИХАЯ ГЕОГРАФИЯ</span>
      </footer>
    </main>
  );
}
