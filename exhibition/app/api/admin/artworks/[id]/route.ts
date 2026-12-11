import { NextResponse } from "next/server";
import { isValidArtworkInput, requireAdminApi } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const supabase = createSupabaseAdminClient();
  if (!supabase) return NextResponse.json({ error: "Supabase не настроен на сервере." }, { status: 503 });
  const { data, error } = await supabase
    .from("artworks")
    .select("id,slug,title,artist_name,created_month,created_year,commentary,telegram_url,telegram_chat_id,published,created_at,artwork_images(id,image_url,storage_path,alt_text,sort_order)")
    .eq("id", id).maybeSingle();
  if (error) {
    console.error("Artwork lookup failed:", error.message);
    return NextResponse.json({ error: "Не удалось загрузить работу." }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "Работа не найдена." }, { status: 404 });
  return NextResponse.json({ artwork: data });
}

export async function PUT(request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const supabase = createSupabaseAdminClient();
  if (!supabase) return NextResponse.json({ error: "Supabase не настроен на сервере." }, { status: 503 });
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный формат данных." }, { status: 400 });
  }
  if (!isValidArtworkInput(input) || !input.slug) return NextResponse.json({ error: "Проверьте поля и адрес работы." }, { status: 400 });
  const { images, ...artwork } = input;
  const { data: existingImages, error: readError } = await supabase
    .from("artwork_images").select("storage_path").eq("artwork_id", id);
  if (readError) {
    console.error("Artwork image lookup failed:", readError.message);
    return NextResponse.json({ error: "Не удалось обновить фотографии." }, { status: 500 });
  }
  const { data, error } = await supabase.from("artworks")
    .update({ ...artwork, updated_at: new Date().toISOString() })
    .eq("id", id).select("id").maybeSingle();
  if (error) {
    console.error("Artwork update failed:", error.message);
    const conflict = error.code === "23505";
    return NextResponse.json({ error: conflict ? "Этот адрес уже занят." : "Не удалось сохранить изменения." }, { status: conflict ? 409 : 500 });
  }
  if (!data) return NextResponse.json({ error: "Работа не найдена." }, { status: 404 });

  const { error: deleteError } = await supabase.from("artwork_images").delete().eq("artwork_id", id);
  if (deleteError) {
    console.error("Artwork image replacement failed:", deleteError.message);
    return NextResponse.json({ error: "Работа сохранена, но список фотографий не обновился." }, { status: 500 });
  }
  if (images.length) {
    const { error: insertError } = await supabase.from("artwork_images").insert(images.map((image) => ({ ...image, artwork_id: id })));
    if (insertError) {
      console.error("Artwork image save failed:", insertError.message);
      return NextResponse.json({ error: "Работа сохранена, но фотографии не удалось обновить." }, { status: 500 });
    }
  }
  const removedPaths = (existingImages ?? []).map((image) => image.storage_path).filter((path): path is string => !!path)
    .filter((path) => !images.some((image) => image.storage_path === path));
  if (removedPaths.length) {
    const { error: storageError } = await supabase.storage.from("artwork-images").remove(removedPaths);
    if (storageError) console.error("Removed artwork image cleanup failed:", storageError.message);
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const supabase = createSupabaseAdminClient();
  if (!supabase) return NextResponse.json({ error: "Supabase не настроен на сервере." }, { status: 503 });
  const { data: images, error: imageError } = await supabase.from("artwork_images").select("storage_path").eq("artwork_id", id);
  if (imageError) {
    console.error("Artwork image cleanup lookup failed:", imageError.message);
    return NextResponse.json({ error: "Не удалось удалить работу." }, { status: 500 });
  }
  const { data, error } = await supabase.from("artworks").delete().eq("id", id).select("id").maybeSingle();
  if (error) {
    console.error("Artwork deletion failed:", error.message);
    return NextResponse.json({ error: "Не удалось удалить работу." }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "Работа не найдена." }, { status: 404 });
  const paths = (images ?? []).map((image) => image.storage_path).filter((path): path is string => !!path);
  if (paths.length) {
    const { error: storageError } = await supabase.storage.from("artwork-images").remove(paths);
    if (storageError) console.error("Artwork image cleanup failed:", storageError.message);
  }
  return NextResponse.json({ ok: true });
}
