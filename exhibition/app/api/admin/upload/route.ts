import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const allowedTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const supabase = createSupabaseAdminClient();
  if (!supabase) return NextResponse.json({ error: "Supabase не настроен на сервере." }, { status: 503 });

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный запрос на загрузку фотографии." }, { status: 400 });
  }

  if (!input || typeof input !== "object") {
    return NextResponse.json({ error: "Некорректный запрос на загрузку фотографии." }, { status: 400 });
  }
  const { contentType, size } = input as Record<string, unknown>;
  if (typeof contentType !== "string") {
    return NextResponse.json({ error: "Выберите фотографию." }, { status: 400 });
  }
  const extension = allowedTypes[contentType];
  if (!extension) return NextResponse.json({ error: "Поддерживаются JPG, PNG, WebP и AVIF." }, { status: 400 });
  if (typeof size !== "number" || !Number.isSafeInteger(size) || size < 1 || size > 15 * 1024 * 1024) {
    return NextResponse.json({ error: "Размер фотографии не должен превышать 15 МБ." }, { status: 400 });
  }

  const path = `${crypto.randomUUID()}.${extension}`;
  const { data, error } = await supabase.storage.from("artwork-images").createSignedUploadUrl(path);
  if (error) {
    console.error("Artwork signed upload URL creation failed:", error.message);
    return NextResponse.json({ error: "Не удалось подготовить загрузку фотографии." }, { status: 500 });
  }
  const { data: publicUrl } = supabase.storage.from("artwork-images").getPublicUrl(path);
  return NextResponse.json({ token: data.token, image_url: publicUrl.publicUrl, storage_path: path });
}
