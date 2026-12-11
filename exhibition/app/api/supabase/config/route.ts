import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    process.env.EXHIBITION_SUPABASE_SUPABASE_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_EXHIBITION_SUPABASE_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    return NextResponse.json(
      { error: "Supabase не настроен." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { url, publishableKey },
    { headers: { "Cache-Control": "no-store" } },
  );
}
