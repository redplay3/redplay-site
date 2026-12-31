import { createPublicClient } from "@/lib/supabase/public";
import { articleCoverUrl } from "@/lib/articles/cover";

export const dynamic = "force-dynamic";

// Keep the link hub independent of the archive size and of third-party embeds.
export async function GET() {
  const db = createPublicClient();
  if (!db) return Response.json({}, { headers: { "Cache-Control": "no-store" } });
  const now = new Date().toISOString();
  const cutoff = new Date(Date.now() - 29 * 86400000).toISOString();
  const signal = AbortSignal.timeout(4200);
  const [posts, clips] = await Promise.allSettled([
    db.from("articles").select("id,title,edition,category,slug,cover,published_at")
      .eq("status", "published").lte("published_at", now)
      .order("published_at", { ascending: false }).order("id").limit(6).abortSignal(signal),
    db.from("redplay_video_stats").select("video_id,title,duration_seconds")
      .eq("video_kind", "videos").gte("catalog_at", cutoff).lte("published_at", now)
      .order("published_at", { ascending: false }).order("video_id").limit(6).abortSignal(signal)
  ]);
  const articles = posts.status === "fulfilled" ? posts.value.data?.flatMap(a => {
    if (!a.title || ![a.edition,a.category,a.slug].every(s => typeof s === "string" && /^[a-z0-9-]+$/.test(s))) return [];
    const cover = articleCoverUrl(a.cover);
    const allowed = /^\/(?![\\/])|^https:\/\/(?:i\.ytimg\.com|vpsocmwsvwyavrmduzth\.supabase\.co)\//.test(cover);
    return [{ published: a.published_at, title: a.title, path: "/lineage-2/"+a.edition+"/"+a.category+"/"+a.slug, cover: allowed ? cover : "/replica-hero.webp" }];
  }).slice(0, 3) : undefined;
  const videos = clips.status === "fulfilled" ? clips.value.data?.flatMap(v =>
    v.title && /^[\w-]{11}$/.test(v.video_id) ? [{ id:v.video_id, title:v.title, seconds:v.duration_seconds }] : []
  ).slice(0, 3) : undefined;
  return Response.json({ articles, videos }, { headers: {
    "Cache-Control": articles?.length && videos?.length ? "public, max-age=60, s-maxage=300, stale-while-revalidate=1200" : "no-store"
  }});
}
