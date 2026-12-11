const optimizedHosts = new Set(["images.unsplash.com"]);

export function isOptimizableImageUrl(src: string) {
  try {
    const url = new URL(src);
    return url.protocol === "https:" &&
      (url.hostname.endsWith(".supabase.co") || optimizedHosts.has(url.hostname));
  } catch {
    return false;
  }
}
