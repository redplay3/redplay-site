import { createPublicClient } from "@/lib/supabase/public";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = createPublicClient();
  const unavailable = () => Response.json({ unavailable: true }, {
    status: 503, headers: { "Cache-Control": "no-store" },
  });
  if (!db) return unavailable();
  const views: Record<string, number> = {};
  let checkedAt = "";
  for (let from = 0; ; from += 500) {
    const { data, error } = await db.from("redplay_video_stats")
      .select("video_id,views,checked_at").not("views", "is", null)
      .gte("checked_at", new Date(Date.now() - 29 * 86400000).toISOString())
      .order("video_id").range(from, from + 499);
    if (error) return unavailable();
    for (const row of data) {
      if (Number.isSafeInteger(row.views) && row.views >= 0) {
        views[row.video_id] = row.views;
        if (row.checked_at > checkedAt) checkedAt = row.checked_at;
      }
    }
    if (data.length < 500) break;
  }
  if (!checkedAt) return unavailable();
  return Response.json({ views, checkedAt }, {
    headers: { "Cache-Control": "public, max-age=15, s-maxage=45, stale-if-error=1800" },
  });
}
