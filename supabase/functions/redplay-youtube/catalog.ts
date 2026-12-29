export type Kind = "videos" | "shorts" | "streams";
type Edition = "main" | "essence" | "basic" | "special" | "legacy";
export type Video = {
  id: string;
  snippet: {
    title: string; publishedAt: string; channelId: string; liveBroadcastContent?: string;
    description?: string; tags?: string[];
    thumbnails?: Record<string,{url: string}>;
  };
  status: {privacyStatus: string; uploadStatus: string; embeddable: boolean};
  contentDetails: {duration: string};
  liveStreamingDetails?: {actualStartTime?: string; actualEndTime?: string};
  statistics?: {viewCount?: string; likeCount?: string};
};

function editionsIn(value: string): Edition[] {
  const s = value.toLowerCase().replace(/ё/g,"е")
    .replace(/(?:lineage|линейдж|линейка|л|l)\s*(?:ii|2)\s*[:_-]?\s*/g," ")
    .replace(/[_#]/g," ");
  const found: Edition[] = [];
  if (/\bmain\b|(?:^|[^\p{L}])м[еэ]йн(?:[аеу]|ом)?(?!\p{L})|на руне(?!\p{L})|\blive\s+(?:eu|na|сша)|основн(?:ая|ой) верси/u.test(s)) found.push("main");
  if (/\bessence\b|эссен[сц]|ессен[сц]|эсенс|эсэнс/.test(s)) found.push("essence");
  if (/\b(?:basic|lite)\b|(?:^|[^\p{L}])(?:б[еэ]йсик|басик|лайт)(?:[аеу]|ом)?(?!\p{L})/u.test(s)) found.push("basic");
  if (/\bspecial(?:\s*projects?)?\b|\bproject\s*(?:eva|wolf|samurai)\b|\b(?:eva|wolf)\s*(?:&|и|\/|\+|,|and)\s*(?:wolf|eva)\b|спе[шц]л|спецпроект|проект (?:ева|вольф)/.test(s)) found.push("special");
  if (/(?:lineage\s*(?:2|ii)|\bl2)\s+(?:wolf|eva)\b/i.test(value) && !found.includes("special")) found.push("special");
  return found;
}

// Prefer the editor's title. Exclude recurring promo links and generic tag lists.
export function classify(title: string, description="", tags:string[]=[]) {
  const direct = editionsIn(title);
  if (direct.length) return direct;
  if (/\b(?:legacy|classic)\b|классическ(?:ая|ую) lineage|линейдж\s*2\s*классик/i.test(title)) return ["legacy"];
  if (/gran saga|throne (?:and|&) liberty|\bgta\s*\d|genshin impact|до появления lineage/i.test(title)) return [];
  const lead = description.split(/\r?\n/).filter(line=>!/(https?:|t\.me|бонус|промокод|начать игр|регистр|подписыва|ссылк|скачать)/i.test(line))
    .map(line=>line.trim()).filter(Boolean).slice(0,2).join(" ").slice(0,360);
  const context = editionsIn(lead);
  if (context.length && context.length<=2) return context;
  const tagged = editionsIn(tags.join(" "));
  return tagged.length===1 ? tagged : [];
}

export function seconds(iso: string) {
  const match = /^P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!match) return 0;
  return (+match[1]||0)*86400 + (+match[2]||0)*3600 + (+match[3]||0)*60 + (+match[4]||0);
}

export function publicEntry(item: Video, channel: string, format?: Kind) {
  const {snippet:s, status, liveStreamingDetails:live} = item;
  if (!s?.title || s.channelId!==channel || status?.privacyStatus!=="public" ||
      status.uploadStatus!=="processed" || (s.liveBroadcastContent && s.liveBroadcastContent!=="none") ||
      (live?.actualStartTime && !live.actualEndTime)) return null;
  const duration = seconds(item.contentDetails?.duration);
  if (!duration || !Number.isFinite(Date.parse(s.publishedAt))) return null;
  const kind = format ?? (live?.actualEndTime ? "streams" : "videos");
  const image = s.thumbnails?.maxres?.url || s.thumbnails?.standard?.url || s.thumbnails?.high?.url || s.thumbnails?.medium?.url || "";
  return {
    title:s.title, published_at:s.publishedAt, duration_seconds:duration,
    thumbnail_url:/^https:\/\/i(?:\d+)?\.ytimg\.com\/(?:vi|vi_webp)\/[\w-]+\/[\w.-]+$/.test(image)
      ? image : "https://i.ytimg.com/vi/"+item.id+"/hqdefault.jpg",
    video_kind:kind, editions:classify(s.title,s.description,s.tags), embeddable:status.embeddable!==false
  };
}
