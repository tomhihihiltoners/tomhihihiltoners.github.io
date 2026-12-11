"use client";

import { createBrowserClient } from "@supabase/ssr";

let browserClient: ReturnType<typeof createBrowserClient> | null = null;

export async function createSupabaseBrowserClient() {
  if (browserClient) return browserClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_EXHIBITION_SUPABASE_SUPABASE_PUBLISHABLE_KEY;
  if (url && key) {
    browserClient = createBrowserClient(url, key);
    return browserClient;
  }

  const response = await fetch("/api/supabase/config", { cache: "no-store" });
  const config = (await response.json()) as {
    url?: unknown;
    publishableKey?: unknown;
    error?: unknown;
  };
  if (!response.ok) {
    throw new Error(typeof config.error === "string" ? config.error : "Supabase не настроен.");
  }
  if (typeof config.url !== "string" || typeof config.publishableKey !== "string") {
    throw new Error("Не удалось загрузить публичную конфигурацию Supabase.");
  }

  browserClient = createBrowserClient(config.url, config.publishableKey);
  return browserClient;
}
