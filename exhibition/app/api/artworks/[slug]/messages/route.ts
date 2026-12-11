import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ slug: string }> };
const recentSends = new Map<string, number[]>();

export async function POST(request: NextRequest, { params }: RouteContext) {
  const { slug } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Проверьте заполнение формы." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Проверьте заполнение формы." }, { status: 400 });
  }
  const input = body as Record<string, unknown>;
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const message = typeof input.message === "string" ? input.message.trim() : "";
  if (name.length > 100 || message.length < 10 || message.length > 2000) {
    return NextResponse.json({ error: "Имя должно быть не длиннее 100 символов, сообщение — от 10 до 2000." }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const recent = (recentSends.get(ip) ?? []).filter((time) => now - time < 60_000);
  if (recentSends.size > 2000) {
    for (const [address, timestamps] of recentSends) {
      if (!timestamps.some((time) => now - time < 60_000)) recentSends.delete(address);
    }
  }
  if (recent.length >= 5) {
    return NextResponse.json({ error: "Слишком много сообщений. Попробуйте через минуту." }, { status: 429 });
  }
  recentSends.set(ip, [...recent, now]);

  const supabase = createSupabaseAdminClient();
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!supabase || !token) {
    return NextResponse.json({ error: "Отправка сообщений пока не настроена. Попробуйте позже." }, { status: 503 });
  }
  const { data: artwork, error: lookupError } = await supabase
    .from("artworks")
    .select("title,artist_name,telegram_chat_id")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (lookupError) {
    console.error("Could not find message recipient:", lookupError.message);
    return NextResponse.json({ error: "Не удалось найти автора этой работы." }, { status: 500 });
  }
  if (!artwork) return NextResponse.json({ error: "Работа не найдена." }, { status: 404 });

  const text = [
    `Отклик на фотографию «${artwork.title}»`,
    `Автор: ${artwork.artist_name}`,
    `От: ${name || "Без имени"}`,
    "",
    message,
  ].join("\n");
  let telegramResponse: Response;
  try {
    telegramResponse = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: artwork.telegram_chat_id, text }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    console.error("Telegram delivery failed:", error);
    return NextResponse.json({ error: "Не удалось связаться с Telegram. Попробуйте позже." }, { status: 502 });
  }
  if (!telegramResponse.ok) {
    const responseText = await telegramResponse.text();
    console.error("Telegram returned an error:", telegramResponse.status, responseText);
    return NextResponse.json({ error: "Telegram не принял сообщение. Попробуйте позже." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
