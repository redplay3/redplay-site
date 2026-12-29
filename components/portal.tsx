import shell from "@/lib/portal/shell.json";
import PortalBoot from "./portal-boot";
import {PageFeedback} from "@/components/page-feedback";

type Item = { edition:string; category:string; slug:string; title:string };

export default function Portal({articles=[], article, current="/"}:{
  articles?:Item[]; article?:{title:string;content:unknown}; current?:string
}) {
  return <>
    {/* Isolate magazine styles from the editor and standalone game tools. */}
    {/* eslint-disable-next-line @next/next/no-css-tags */}
    <link rel="stylesheet" href="/portal/magazine.css?v=11.1" />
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
    <PortalBoot article={article}/>
  </>;
}
