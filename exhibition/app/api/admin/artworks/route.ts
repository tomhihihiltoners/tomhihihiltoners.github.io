import { NextResponse } from "next/server";
import { isValidArtworkInput, requireAdminApi, slugify } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const supabase = createSupabaseAdminClient();
  if (!supabase) return NextResponse.json({ error: "Supabase не настроен на сервере." }, { status: 503 });
  const { data, error } = await supabase
    .from("artworks")
    .select("id,slug,title,artist_name,created_month,created_year,commentary,telegram_url,telegram_chat_id,published,created_at,artwork_images(id,image_url,storage_path,alt_text,sort_order)")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Admin artwork list failed:", error.message);
    return NextResponse.json({ error: "Не удалось загрузить каталог." }, { status: 500 });
  }
  return NextResponse.json({ artworks: data });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const supabase = createSupabaseAdminClient();
  if (!supabase) return NextResponse.json({ error: "Supabase не настроен на сервере." }, { status: 503 });
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный формат данных." }, { status: 400 });
  }
  if (!isValidArtworkInput(input)) return NextResponse.json({ error: "Проверьте поля и изображения работы." }, { status: 400 });

  const slug = input.slug || slugify(input.title);
  const { data: duplicate } = await supabase.from("artworks").select("id").eq("slug", slug).maybeSingle();
  if (duplicate) return NextResponse.json({ error: "Этот адрес уже занят. Измените URL работы." }, { status: 409 });
  const { images, ...artwork } = input;
  const { data, error } = await supabase.from("artworks").insert({ ...artwork, slug }).select("id").single();
  if (error) {
    console.error("Artwork creation failed:", error.message);
    const conflict = error.code === "23505";
    return NextResponse.json({ error: conflict ? "Этот адрес уже занят. Измените URL работы." : "Не удалось создать работу." }, { status: conflict ? 409 : 500 });
  }
  if (images.length) {
    const { error: imageError } = await supabase.from("artwork_images").insert(images.map((image) => ({ ...image, artwork_id: data.id })));
    if (imageError) {
      await supabase.from("artworks").delete().eq("id", data.id);
      console.error("Artwork image records creation failed:", imageError.message);
      return NextResponse.json({ error: "Не удалось сохранить фотографии. Повторите попытку." }, { status: 500 });
    }
  }
  return NextResponse.json({ id: data.id, slug }, { status: 201 });
}
