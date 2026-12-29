import { createPublicClient } from "@/lib/supabase/public";

export const dynamic = "force-dynamic";

const columns = "video_id,title,video_kind,duration_seconds,thumbnail_url,published_at,editions,embeddable,views,likes,likes_checked_at,catalog_at";
const unavailable = () => Response.json({ unavailable: true }, { status: 503, headers: { "Cache-Control": "no-store" } });

export async function GET() {
  const db = createPublicClient();
  if (!db) return unavailable();
  const cutoff = new Date(Date.now() - 29 * 86400000).toISOString();
  const entries = new Map();
  let checkedAt = "";
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await db.from("redplay_video_stats")
      .select(columns).gte("catalog_at", cutoff).not("title", "is", null)
      .order("video_id").range(offset, offset + 499);
    if (error) return unavailable();
    for (const row of data) {
      if (!/^[\w-]{11}$/.test(row.video_id) || !row.title || !row.published_at) continue;
      if (row.catalog_at > checkedAt) checkedAt = row.catalog_at;
      entries.set(row.video_id, {
        id: row.video_id, title: row.title, kind: row.video_kind,
        seconds: row.duration_seconds, publishedAt: row.published_at,
        editions: row.editions, thumbnail: row.thumbnail_url, embeddable: row.embeddable,
        views: row.views, likes: row.likes_checked_at >= cutoff ? row.likes : null,
      });
    }
    if (data.length < 500) break;
  }
  if (!entries.size) return unavailable();
  const items = [...entries.values()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  // Keep the old home widget working while the magazine consumes the full catalog.
  const videos = items.filter(item => item.kind === "videos").slice(0, 3).map(item => ({
    id: item.id, title: item.title, thumbnail: item.thumbnail,
    published: new Date(item.publishedAt).toLocaleDateString("ru-RU", { timeZone: "Europe/Kyiv" }),
    url: "https://www.youtube.com/watch?v=" + item.id,
  }));
  return Response.json({ items, checkedAt, videos }, {
    headers: { "Cache-Control": "public, max-age=15, s-maxage=45, stale-if-error=1800" },
  });
}
