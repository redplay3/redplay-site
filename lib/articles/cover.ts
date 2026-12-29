export const defaultArticleCover = "/portal/elf-12.webp?v=4";

export function articleCoverUrl(cover?: {src?: string} | null) {
  const src = typeof cover?.src === "string" ? cover.src.trim() : "";
  if (/^\/(?![/\\])/.test(src)) return src;
  try {
    const url = new URL(src);
    if (url.protocol === "https:") return url.href;
  } catch { /* Empty or invalid URL. */ }
  return defaultArticleCover;
}
