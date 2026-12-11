import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Artwork } from "@/lib/types";

const selection = "id,slug,title,artist_name,created_month,created_year,commentary,telegram_url,published,created_at,artwork_images(id,image_url,alt_text,sort_order)";

export async function getPublishedArtworks(): Promise<Artwork[] | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("artworks")
    .select(selection)
    .eq("published", true)
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Could not load published artworks:", error.message);
    throw new Error("Каталог временно недоступен.");
  }
  return (data ?? []) as unknown as Artwork[];
}

export async function getPublishedArtwork(slug: string): Promise<Artwork | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("artworks")
    .select(selection)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) {
    console.error("Could not load artwork:", error.message);
    throw new Error("Фотография временно недоступна.");
  }
  return data as unknown as Artwork | null;
}

export function monthYear(month: number, year: number) {
  return new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" })
    .format(new Date(year, month - 1, 1));
}
