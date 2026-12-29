/* eslint-disable @next/next/no-html-link-for-pages -- Full document navigation for the magazine. */
import { ChevronRight } from "lucide-react";
import { articleCategories, buildArticlePath, guideSourceCategories } from "@/lib/articles/catalog";
import { articleCoverUrl } from "@/lib/articles/cover";
import type { ArticleCategory, ArticleEdition } from "@/lib/articles/types";
import { categorySeo, editionSeo } from "@/lib/seo";
import { createPublicClient } from "@/lib/supabase/public";
import { PageFeedback } from "./page-feedback";
import FeedCover from "./feed-cover";

type Story = {
  id:string; title:string; description:string; edition:ArticleEdition; category:ArticleCategory;
  slug:string; tags:string[] | null; published_at:string | null; updated_at:string; cover?:{src?:string}|null
};
const date=new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"short",year:"numeric"});

function inTopic(item:Story,topic:ArticleCategory){
  if(topic==="guides")return guideSourceCategories.includes(item.category);
  return item.category===topic || (topic==="calculators" && item.tags?.includes("Калькуляторы"));
}

async function loadStories(edition:ArticleEdition){
  const db=createPublicClient();
  const editions=edition==="essence"?["essence","special-project"]:[edition];
  const stories:Story[]=[];
  if(db){
    const now=new Date().toISOString();
    for(let offset=0;;offset+=200){
      const {data,error}=await db.from("articles")
        .select("id,title,description,edition,category,slug,tags,published_at,updated_at,cover")
        .eq("status","published").lte("published_at",now).in("edition",editions)
        .order("published_at",{ascending:false}).order("id").range(offset,offset+199);
      if(error)return null;
      stories.push(...data as Story[]);
      if(data.length<200)break;
    }
  }
  if(edition==="main"&&!stories.some(a=>a.slug==="replica"&&a.category==="updates")){
    stories.push({
      id:"replica",title:"Replica для Lineage 2 Main: межсерверные вторжения, Вершина Богов и 13 новых агатионов",
      description:"Как попасть в Реплику, где охотиться и какие награды можно получить.",
      edition:"main",category:"updates",slug:"replica",tags:["Replica"],cover:{src:"/replica-hero.webp"},
      published_at:"2026-09-12T10:30:00+03:00",updated_at:"2026-09-12T13:30:00+03:00",
    });
  }
  return stories.sort((a,b)=>Date.parse(b.published_at||b.updated_at)-Date.parse(a.published_at||a.updated_at));
}

export default async function EditionFeed({edition,topic}:{edition:ArticleEdition;topic?:ArticleCategory}){
  const root="/lineage-2/"+edition;
  const all=await loadStories(edition);
  const stories=all||[];
  const available=articleCategories.filter(c=>stories.some(s=>inTopic(s,c.value)));
  const filtered=topic?stories.filter(s=>inTopic(s,topic)):stories;
  const show=filtered.length?filtered:stories.slice(0,4);
  const title=topic?categorySeo[topic].title:editionSeo[edition].label;
  return <main className="rp-catalog">
    <div className="rp-crumbs">
      <a href="/lineage-2/publications">Публикации</a><ChevronRight size={14}/>
      {topic?<a href={root}>{editionSeo[edition].shortLabel}</a>:<span>{editionSeo[edition].shortLabel}</span>}
    </div>
    <div className="rp-catalog-title"><h1>{title}</h1><PageFeedback pageKey={topic?root+"/"+topic:root}/></div>
    <div className="rp-topics" role="navigation" aria-label="Разделы публикаций">
      <a href={root} aria-current={!topic?"page":undefined}>Все</a>
      {available.map(c=><a key={c.value} href={root+"/"+c.value} aria-current={topic===c.value?"page":undefined}>{c.label}</a>)}
    </div>
    {!filtered.length&&<div className="rp-no-stories">
      <p>{!all?"Не удалось загрузить публикации.":topic?"По этой теме пока нет публикаций.":"Для этой версии пока нет отдельных публикаций."}</p>
      <a href={edition==="special-project"?"/lineage-2/essence":"/lineage-2/publications"}>
        {edition==="special-project"?"Читать об Essence и Special Project":"Все публикации RedPlay"}<ChevronRight size={16}/>
      </a>
      {show.length>0&&<h2>Новое в {editionSeo[edition].shortLabel}</h2>}
    </div>}
    {show.map((a,i)=><a key={a.id} className="rp-story-row" href={buildArticlePath(a.edition,a.category,a.slug)}>
      <FeedCover src={articleCoverUrl(a.cover)} first={i===0}/>
      <div>
        <div className="rp-row-info"><span>{categorySeo[a.category].label}</span><time dateTime={a.published_at||a.updated_at}>{date.format(new Date(a.published_at||a.updated_at))}</time></div>
        <h2>{a.title}</h2><p>{a.description}</p>
      </div>
    </a>)}
  </main>;
}
