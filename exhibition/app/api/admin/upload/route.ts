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
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Не удалось прочитать фотографию." }, { status: 400 });
  }
  const file = formData.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Выберите фотографию." }, { status: 400 });
  const extension = allowedTypes[file.type];
  if (!extension) return NextResponse.json({ error: "Поддерживаются JPG, PNG, WebP и AVIF." }, { status: 400 });
  if (!file.size || file.size > 15 * 1024 * 1024) return NextResponse.json({ error: "Размер фотографии не должен превышать 15 МБ." }, { status: 400 });

  const path = `${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from("artwork-images").upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) {
    console.error("Artwork image upload failed:", error.message);
    return NextResponse.json({ error: "Не удалось загрузить фотографию." }, { status: 500 });
  }
  const { data } = supabase.storage.from("artwork-images").getPublicUrl(path);
  return NextResponse.json({ image_url: data.publicUrl, storage_path: path });
}
