import "server-only";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function isAdminSession() {
  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const supabase = await createSupabaseServerClient();
  if (!expectedEmail || !supabase) return false;
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user?.email) return false;
  return user.email.toLowerCase() === expectedEmail;
}

export async function requireAdminApi() {
  const admin = await isAdminSession();
  if (!admin) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Требуется вход администратора." }, { status: 401 }),
    };
  }
  return { ok: true as const };
}

export function slugify(value: string) {
  const transliteration: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh",
    з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
    п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts",
    ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  };
  return value.toLowerCase().split("").map((character) => transliteration[character] ?? character)
    .join("").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "fotografiya";
}

function isPublicHttpsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function isValidArtworkInput(value: unknown): value is {
  title: string;
  artist_name: string;
  created_month: number;
  created_year: number;
  commentary: string;
  telegram_url: string;
  telegram_chat_id: string;
  published: boolean;
  images: Array<{ image_url: string; storage_path: string | null; alt_text: string; sort_order: number }>;
  slug?: string;
} {
  if (!value || typeof value !== "object") return false;
  const input = value as Record<string, unknown>;
  if (typeof input.title !== "string" || !input.title.trim() || input.title.length > 180) return false;
  if (typeof input.artist_name !== "string" || !input.artist_name.trim() || input.artist_name.length > 180) return false;
  if (!Number.isInteger(input.created_month) || Number(input.created_month) < 1 || Number(input.created_month) > 12) return false;
  if (!Number.isInteger(input.created_year) || Number(input.created_year) < 1900 || Number(input.created_year) > 2100) return false;
  if (typeof input.commentary !== "string" || input.commentary.length > 10000) return false;
  if (typeof input.telegram_url !== "string" || input.telegram_url.length > 500) return false;
  if (input.telegram_url && !/^https:\/\/t\.me\/[A-Za-z0-9_/?=+-]+$/.test(input.telegram_url)) return false;
  if (typeof input.telegram_chat_id !== "string" || !input.telegram_chat_id.trim() || input.telegram_chat_id.length > 100) return false;
  if (typeof input.published !== "boolean" || !Array.isArray(input.images) || input.images.length > 20) return false;
  if (input.slug !== undefined && (typeof input.slug !== "string" || (input.slug !== "" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)) || input.slug.length > 80)) return false;
  return input.images.every((item) => {
    if (!item || typeof item !== "object") return false;
    const image = item as Record<string, unknown>;
    return typeof image.image_url === "string" && image.image_url.length <= 2048 && isPublicHttpsUrl(image.image_url)
      && (image.storage_path === null || typeof image.storage_path === "string")
      && typeof image.alt_text === "string" && image.alt_text.length <= 300
      && Number.isInteger(image.sort_order) && Number(image.sort_order) >= 0;
  });
}
