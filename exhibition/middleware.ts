import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/admin") || pathname === "/admin/login") return NextResponse.next();

  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    process.env.EXHIBITION_SUPABASE_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.EXHIBITION_SUPABASE_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_EXHIBITION_SUPABASE_SUPABASE_PUBLISHABLE_KEY;
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const loginUrl = new URL("/admin/login", request.url);
  if (!url || !key || !adminEmail) {
    loginUrl.searchParams.set("setup", "1");
    return NextResponse.redirect(loginUrl);
  }

  let response = NextResponse.next({ request });
  type CookieUpdate = { name: string; value: string; options: Parameters<typeof response.cookies.set>[2] };
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet: CookieUpdate[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  if (user?.email?.toLowerCase() !== adminEmail) return NextResponse.redirect(loginUrl);
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
