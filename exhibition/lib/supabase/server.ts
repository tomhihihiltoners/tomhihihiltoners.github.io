import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export async function createSupabaseServerClient() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    process.env.EXHIBITION_SUPABASE_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.EXHIBITION_SUPABASE_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_EXHIBITION_SUPABASE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;

  const cookieStore = await cookies();
  type CookieUpdate = { name: string; value: string; options: Parameters<typeof cookieStore.set>[2] };
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: CookieUpdate[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server components cannot write refreshed cookies; middleware handles that path.
        }
      },
    },
  });
}

export function createSupabaseAdminClient() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    process.env.EXHIBITION_SUPABASE_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.EXHIBITION_SUPABASE_SUPABASE_SERVICE_ROLE_KEY ??
    process.env.EXHIBITION_SUPABASE_SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
