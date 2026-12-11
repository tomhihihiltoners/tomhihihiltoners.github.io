"use client";

import Image from "next/image";
import { useState } from "react";
import type { ArtworkImage } from "@/lib/types";
import { isOptimizableImageUrl } from "@/lib/image-url";

export default function ArtworkGallery({ title, images }: { title: string; images: ArtworkImage[] }) {
  const [active, setActive] = useState(0);
  const image = images[active];
  const move = (direction: number) => setActive((current) => (current + direction + images.length) % images.length);

  return (
    <div className="gallery-viewer">
      <div className="gallery-main">
        <Image
          src={image.image_url}
          alt={image.alt_text || title}
          width={2000}
          height={1400}
          sizes="100vw"
          priority
          unoptimized={!isOptimizableImageUrl(image.image_url)}
        />
        <div className="gallery-controls">
          <button type="button" onClick={() => move(-1)} aria-label="Предыдущая фотография">←</button>
          <span>{String(active + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
          <button type="button" onClick={() => move(1)} aria-label="Следующая фотография">→</button>
        </div>
      </div>
      {image.alt_text && <p className="gallery-caption">{image.alt_text}</p>}
      <div className="gallery-thumbnails" aria-label="Выбрать фотографию">
        {images.map((item, index) => (
          <button
            type="button"
            className={index === active ? "thumbnail active" : "thumbnail"}
            key={item.id}
            onClick={() => setActive(index)}
            aria-label={`Фотография ${index + 1}`}
            aria-pressed={index === active}
          >
            <Image src={item.image_url} alt="" width={100} height={72} sizes="100px" unoptimized={!isOptimizableImageUrl(item.image_url)} />
          </button>
        ))}
      </div>
    </div>
  );
}
