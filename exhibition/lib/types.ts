export type ArtworkImage = {
  id: string;
  image_url: string;
  storage_path: string | null;
  alt_text: string;
  sort_order: number;
};

export type Artwork = {
  id: string;
  slug: string;
  title: string;
  artist_name: string;
  created_month: number;
  created_year: number;
  commentary: string;
  telegram_url: string;
  telegram_chat_id?: string;
  published: boolean;
  created_at: string;
  images: ArtworkImage[];
};

export type ArtworkInput = Omit<Artwork, "id" | "created_at" | "images"> & {
  images: Array<Pick<ArtworkImage, "image_url" | "storage_path" | "alt_text" | "sort_order">>;
};
