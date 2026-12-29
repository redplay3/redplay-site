import { publicEntry, type Video, type Kind } from "./catalog.ts";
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
  return page;
}

// Read every page. Per-format channel playlists are supplemental signals:
// missing or delayed lists must not erase a previously verified format.
async function uploads(prefix:string, key:string, receive:(id:string)=>void) {
  let token = "";
  const seen = new Set<string>();
  do {
    if (seen.has(token)) throw Error("repeated page");
    seen.add(token);
    const page = await query("playlistItems",{
      part:"contentDetails",playlistId:prefix+channel.slice(2),maxResults:"50",
      fields:"nextPageToken,items(contentDetails/videoId)",...(token?{pageToken:token}:{})
    },key);
    for(const row of page.items) {
      const id=row.contentDetails?.videoId;
      if(typeof id==="string" && idPattern.test(id)) receive(id);
    }
    token=page.nextPageToken || "";
  } while(token);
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
    const existing = new Map<string,Kind | null>();
    for (let offset=0; ; offset+=500) {
      const {data,error} = await table.select("video_id,video_kind").order("video_id").range(offset,offset+499);
      if (error) return finish(503,"database-read");
      for (const row of data) existing.set(row.video_id,row.video_kind);
      if (data.length<500) break;
    }
    const ids = new Set(existing.keys());
    const formats = new Map<string,Kind>();
    const found = new Map<string,Video>();
    const omitted = new Set<string>();
    const issues:string[] = [];
    if (key) {
      const sources = [["UU",null],["UULF","videos"],["UUSH","shorts"],["UULV","streams"]] as const;
      await Promise.all(sources.map(async ([prefix,kind])=>{
        try {
          await uploads(prefix,key,id=>{
            ids.add(id);
            if(kind && (kind!=="videos" || !formats.has(id))) formats.set(id,kind);
          });
        } catch { issues.push(prefix); }
      }));
      const queue = Array.from(ids);
      async function worker() {
        while (queue.length) {
          const batch = queue.splice(0,50);
          try {
            const page = await query("videos", {
              part:"snippet,contentDetails,status,liveStreamingDetails,statistics",id:batch.join(","),
              fields:"items(id,snippet(channelId,publishedAt,title,description,tags,thumbnails,liveBroadcastContent),status(privacyStatus,uploadStatus,embeddable),contentDetails/duration,liveStreamingDetails(actualStartTime,actualEndTime),statistics(viewCount,likeCount))"
            },key!);
            for (const item of page.items as Video[]) if(batch.includes(item.id)) found.set(item.id,item);
            // Failed requests are never interpreted as removed videos.
            for(const id of batch) if(!found.has(id)) omitted.add(id);
          } catch (e) {
            issues.push(e instanceof Error && /^youtube-\d+$/.test(e.message) ? e.message : "upstream");
          }
        }
      }
      await Promise.all([worker(),worker(),worker(),worker()]);
    }
    const rows = [];
    const unavailable = new Set(omitted);
    for (const [video_id,item] of found) {
      const meta=publicEntry(item,channel,formats.get(video_id) ?? existing.get(video_id) ?? undefined);
      if (!meta) {unavailable.add(video_id);continue}
      const stats=item.statistics;
      rows.push({video_id,...meta,catalog_at:now,
        views:validCount(stats?.viewCount) ? Number(stats.viewCount):null,
        likes:validCount(stats?.likeCount) ? Number(stats.likeCount):null,
        checked_at:now,likes_checked_at:now});
    }
    if (rows.length || (found.size && !issues.length)) {
      if (rows.length) {
        const {error} = await table.upsert(rows);
        if (error) return finish(503,"database-write");
      }
      // Keep IDs for a future return to public visibility.
      const hidden=Array.from(unavailable).filter(id=>existing.get(id));
      while(hidden.length) {
        const {error}=await table.update({title:null,views:null,likes:null,thumbnail_url:null,
          catalog_at:null,checked_at:null,likes_checked_at:null}).in("video_id",hidden.splice(0,100));
        if(error) return finish(503,"visibility-write");
      }
    } else {
      const feed = await latest().catch(()=>new Map<string,number>());
      const fallback=Array.from(feed).filter(([id])=>existing.get(id));
      if (fallback.length) await table.upsert(fallback.map(([video_id,views])=>({video_id,views,checked_at:now})));
      issues.push("feed");
    }
    const cutoff=new Date(Date.now()-29*86400000).toISOString();
    await table.update({likes:null,likes_checked_at:null}).lt("likes_checked_at",cutoff);
    await table.update({title:null,thumbnail_url:null,catalog_at:null}).lt("catalog_at",cutoff);
    await table.update({views:null,checked_at:null}).lt("checked_at",cutoff);
    const summary = {catalog:rows.length,formats:formats.size,views:rows.filter(x=>x.views!=null).length,
      likes:rows.filter(x=>x.likes!=null).length,unavailable:unavailable.size,issues};
    return finish(rows.length?200:503,JSON.stringify(summary));
  } catch { return finish(503,"refresh-error"); }
});
