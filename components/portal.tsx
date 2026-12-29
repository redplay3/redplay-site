import {articleCoverUrl} from "@/lib/articles/cover";
import ReaderDock from "./reader-dock";
import ReaderTools from "./reader-tools";
import type {ReactNode} from "react";
import shell from "@/lib/portal/shell.json";
import PortalBoot from "./portal-boot";
import {PageFeedback} from "@/components/page-feedback";

type Item = { edition:string; category:string; slug:string; title:string; cover?:{src?:string}|null };

export default function Portal({articles=[], article, tools, current="/"}:{
  articles?:Item[]; tools?:ReactNode; article?:{title:string;content:unknown;updated?:string;cover?:{src?:string}|null}; current?:string
}) {
  const covers: Record<string,string> = {};
  for (const item of articles) {
    if ("cover" in item) covers[`/lineage-2/${item.edition}/${item.category}/${item.slug}`] = articleCoverUrl(item.cover);
  }
  if (article) covers[current] = articleCoverUrl(article.cover);
  return <>
    {/* Isolate magazine styles from the editor and standalone game tools. */}
    {/* eslint-disable-next-line @next/next/no-css-tags */}
    <link rel="stylesheet" href="/portal/magazine.css?v=12.1" />
    <div id="consent-position"/>
    <div id="rp-magazine" dangerouslySetInnerHTML={{__html:shell}}/>
    <div id="rp-fallback">
      <h1>{article?.title || "Lineage 2 — публикации RedPlay"}</h1>
      {articles.map(a=><p key={a.slug}><a href={`/lineage-2/${a.edition}/${a.category}/${a.slug}`}>{a.title}</a></p>)}
      {article && Array.isArray(article.content) && article.content.map((s,i)=><section key={i}>
        <h2>{s.label}</h2>{Array.isArray(s.blocks) && s.blocks.map((block:{text?:string}, j:number)=>
          typeof block.text==="string" ? <p key={j}>{block.text}</p> : null)}
      </section>)}
    </div>
    {!article && <div id="rp-footer-feedback"><PageFeedback pageKey={current}/></div>}
    <ReaderDock current={current}/>
    {tools && <ReaderTools>{tools}</ReaderTools>}
    <PortalBoot article={article} covers={covers}/>
  </>;
}
