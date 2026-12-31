import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { articleCoverUrl } from "./cover";
import { newsSeries } from "./news-issue";
import { emptyPins, type Story, type Film, type Pins } from "./recommendations";

type Row={
  id:string; title:string; slug:string; edition:string; category:string;
  tags:string[]|null; cover:{src?:string}|null; published_at:string|null; video_url:string|null;
};
export const fields="id,title,slug,edition,category,tags,cover,published_at,video_url,status";
export function story(row:Row):Story {
  return {
    id:row.id,title:row.title,edition:row.edition,category:row.category,tags:row.tags||[],
    path:"/lineage-2/"+row.edition+"/"+row.category+"/"+row.slug,
    label:newsSeries(row)||({main:"Main",essence:"Essence","special-project":"Special Project"}[row.edition]||"Lineage 2"),
    date:row.published_at||"", image:articleCoverUrl(row.cover),views:0,
    video:row.video_url?.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/)?.[1]||"",
  };
}

const listFilms=unstable_cache(async():Promise<Film[]>=>{
  const db=createPublicClient();
  if(!db)return [];
  const items:Film[]=[];
  // Use the same catalogue freshness window as /api/youtube.
  const cutoff=new Date(Date.now()-29*86400000).toISOString();
  for(let offset=0;;offset+=500){
    const {data,error}=await db.from("redplay_video_stats")
      .select("video_id,title,video_kind,duration_seconds,thumbnail_url,published_at,editions,views")
      .gte("catalog_at",cutoff).eq("embeddable",true).not("title","is",null)
      .lte("published_at",new Date().toISOString()).order("published_at",{ascending:false}).order("video_id")
      .range(offset,offset+499);
    if(error)throw error;
    for(const v of data||[]){
      if(!/^[\w-]{11}$/.test(v.video_id)||!v.title||!v.published_at)continue;
      items.push({id:v.video_id,title:v.title,kind:v.video_kind,seconds:v.duration_seconds||0,
        date:v.published_at,editions:v.editions||[],views:Number(v.views||0),
        image:v.thumbnail_url||"https://i.ytimg.com/vi/"+v.video_id+"/hqdefault.jpg"});
    }
    if(!data||data.length<500)break;
  }
  return items;
},["redplay-related-video-catalog-v1"],{revalidate:300});

async function listArticles(){
  const db=createPublicClient();
  if(!db)return [];
  const {data,error}=await db.from("articles").select(fields)
    .eq("status","published").lte("published_at",new Date().toISOString())
    .order("published_at",{ascending:false}).limit(1000);
  if(error)throw error;
  const articles=(data||[]).map(story);
  if(!articles.length)return [];
  const {data:views}=await db.from("article_views").select("page_key,view_count").limit(1000);
  const totals=new Map((views||[]).map(v=>[v.page_key,Number(v.view_count)]));
  return articles.map(a=>({...a,views:totals.get(a.path)||0}));
}

export async function catalog(){
  const [articles,videos]=await Promise.all([listArticles(),listFilms().catch(()=>[] as Film[])]);
  return {articles,videos};
}

export async function readPins(key:string):Promise<Pins>{
  const db=createPublicClient();
  if(!db)return emptyPins;
  const {data}=await db.from("article_recommendations").select("article_ids,video_ids").eq("source_key",key).maybeSingle();
  return data||emptyPins;
}
