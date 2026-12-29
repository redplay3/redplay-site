import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.116.0";

const channel = "UC0060_eCf8v3zYcokUbdkng";
const idPattern = /^[\w-]{11}$/;
const api = "https://www.googleapis.com/youtube/v3/";
const validCount = (n: unknown): n is string =>
  typeof n === "string" && /^\d+$/.test(n) && Number.isSafeInteger(Number(n));

async function latest() {
  const response = await fetch("https://www.youtube.com/feeds/videos.xml?channel_id=" + channel, {
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw Error("feed");
  const rows = new Map<string, number>();
  for (const entry of (await response.text()).split("<entry>").slice(1)) {
    const id = entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
    const views = entry.match(/<media:statistics\s+views="(\d+)"/)?.[1];
    if (id && validCount(views)) rows.set(id, Number(views));
  }
  return rows;
}

async function query(path: string, params: Record<string,string>, key: string) {
  const res = await fetch(api + path + "?" + new URLSearchParams(params), {
    headers: { "X-Goog-Api-Key": key }, signal: AbortSignal.timeout(9000)
  });
  if (!res.ok) throw Error("youtube-" + res.status);
  const page = await res.json();
  if (!Array.isArray(page?.items)) throw Error("response");
  return page.items;
}

Deno.serve(async req => {
  const supplied = req.headers.get("X-Refresh-Key");
  const reply = (status: number, result: string) => Response.json({ result }, { status });
  if (req.method !== "POST" || !supplied || !/^[a-f0-9]{64}$/.test(supplied)) return reply(403, "forbidden");
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    {auth:{persistSession:false,autoRefreshToken:false}});
  const sync = db.from("redplay_video_sync");
  const {data: job} = await sync.select("trigger_key").eq("id",true).single();
  const time = req.headers.get("X-Refresh-Time") || "";
  if (!job || !/^\d{10}$/.test(time) || Math.abs(Date.now()/1000-Number(time))>90 ||
      !timingSafeEqual(new TextEncoder().encode(createHmac("sha256",job.trigger_key).update(time).digest("hex")),new TextEncoder().encode(supplied))) {
    return reply(403, "forbidden");
  }
  const now = new Date().toISOString();
  async function finish(status: number, result: string) {
    await sync.update({last_run:now,result}).eq("id",true);
    return reply(status,result);
  }
  try {
    const { data: storedKey } = await db.rpc("redplay_youtube_key");
    const key = storedKey?.trim() || Deno.env.get("YOUTUBE_API_KEY")?.trim();
    const table = db.from("redplay_video_stats");
    const ids = new Set<string>();
    for (let offset=0; ; offset+=500) {
      const {data,error} = await table.select("video_id").order("video_id").range(offset,offset+499);
      if (error) return finish(503,"database-read");
      for (const row of data) ids.add(row.video_id);
      if (data.length<500) break;
    }
    const results = new Map<string,number>();
    const likes = new Map<string,number>();
    let missing = 0, failures = 0, reason = "";
    if (key) {
      // Include the latest uploads even when a visitor hasn't opened the site.
      try {
        const uploads = await query("playlistItems", {part:"contentDetails", playlistId:"UU"+channel.slice(2),
          maxResults:"50", fields:"items(contentDetails/videoId)"},key);
        for (const item of uploads) if (idPattern.test(item.contentDetails?.videoId)) ids.add(item.contentDetails.videoId);
      } catch { /* The saved catalog is still usable. */ }
      const queue = Array.from(ids);
      async function worker() {
        while (queue.length) {
          const batch = queue.splice(0,50);
          try {
            const videos = await query("videos", {part:"statistics",id:batch.join(","),fields:"items(id,statistics(viewCount,likeCount))"}, key!);
            for (const item of videos) {
              if (batch.includes(item.id) && validCount(item.statistics?.viewCount)) {
                results.set(item.id,Number(item.statistics.viewCount));
                if (validCount(item.statistics.likeCount)) likes.set(item.id,Number(item.statistics.likeCount));
              }
            }
            missing += batch.filter(id=>!results.has(id)).length;
          } catch (e) {
            failures++;
            reason = e instanceof Error && /^youtube-\d+$/.test(e.message) ? e.message : "upstream";
          }
        }
      }
      await Promise.all([worker(),worker(),worker(),worker()]);
    }
    const source = results.size ? "api" : "feed";
    if (!results.size) {
      const feed = await latest().catch(()=>new Map<string,number>());
      for (const [id,views] of feed) results.set(id,views);
    }
    if (results.size) {
      const {error} = await table.upsert(Array.from(results,([video_id,views])=>({
        video_id, views, checked_at:now,
        ...(source === "api" ? {likes: likes.get(video_id) ?? null, likes_checked_at:now} : {})
      })));
      if (error) return finish(503,"database-write");
    }
    if (source === "feed") {
      await table.update({likes:null, likes_checked_at:null}).lt("likes_checked_at",new Date(Date.now()-29*86400000).toISOString());
    }
    // Expire old data without dropping archived video IDs.
    await table.update({views:null,likes:null,checked_at:null,likes_checked_at:null}).lt("checked_at",new Date(Date.now()-29*86400000).toISOString());
    return finish(results.size ? 200 : 503, [source,results.size,"likes",likes.size,"missing",missing,"failed",failures,reason || (key ? "" : "no-key")].join(" ").trim());
  } catch { return finish(503,"refresh-error"); }
});
