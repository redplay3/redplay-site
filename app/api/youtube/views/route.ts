import { createPublicClient } from "@/lib/supabase/public";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = createPublicClient();
  const unavailable = () => Response.json({ unavailable: true }, {
    status: 503, headers: { "Cache-Control": "no-store" },
  });
  if (!db) return unavailable();
  const views: Record<string, number> = {};
  const likes: Record<string, number> = {};
  const cutoff = new Date(Date.now() - 29 * 86400000).toISOString();
  let checkedAt = "";
  for (let from = 0; ; from += 500) {
    const { data, error } = await db.from("redplay_video_stats")
      .select("video_id,views,checked_at,likes,likes_checked_at").not("views", "is", null)
      .gte("checked_at", cutoff)
      .order("video_id").range(from, from + 499);
    if (error) return unavailable();
    for (const row of data) {
      if (Number.isSafeInteger(row.views) && row.views >= 0) {
        views[row.video_id] = row.views;
        if (Number.isSafeInteger(row.likes) && row.likes >= 0 && row.likes_checked_at >= cutoff) {
          likes[row.video_id] = row.likes;
        }
        if (row.checked_at > checkedAt) checkedAt = row.checked_at;
      }
    }
    if (data.length < 500) break;
  }
  if (!checkedAt) return unavailable();
  return Response.json({ views, likes, checkedAt }, {
    headers: { "Cache-Control": "public, max-age=15, s-maxage=45, stale-if-error=1800" },
  });
}
