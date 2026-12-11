import type { Metadata } from "next";
import "./globals.css";
import "./admin/admin.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Тихая география — выставка фотографии",
    template: "%s — Тихая география",
  },
  description: "Фотографии о месте, времени и том, что остаётся между ними.",
  openGraph: {
    title: "Тихая география — выставка фотографии",
    description: "Цифровой каталог выставки современной фотографии.",
    locale: "ru_RU",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
