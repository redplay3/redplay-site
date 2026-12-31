import "./article-discussion.css";
import {articleCoverUrl} from "@/lib/articles/cover";
import { ChevronRight } from "lucide-react";
import Recommendations from "./recommendations";
import ReaderDock from "./reader-dock";
import ReaderTools from "./reader-tools";
import type {ReactNode} from "react";
import { homeClasses } from "@/lib/portal/home-classes";
import shell from "@/lib/portal/shell.json";
import PortalBoot from "./portal-boot";
import {PageFeedback, HomeScores} from "@/components/page-feedback";

type Item = { edition:string; category:string; slug:string; title:string; cover?:{src?:string}|null };

const homeShell = shell.replace('<section id="gifts"', homeClasses + '<section id="gifts"');
const footerStart = shell.indexOf('<div class="siteEnd">');
const auxiliaryShell = shell.slice(0,footerStart).replace('<main class="wrap" id="home"', '<main hidden class="wrap" id="home"').replace('class="wrap sub"', 'class="wrap sub" hidden');

export default function Portal({children, afterRecommendations, articles=[], article, tools, reader=false, current="/"}:{
  children?: ReactNode; afterRecommendations?: ReactNode; reader?:boolean; articles?:Item[]; tools?:ReactNode; article?:{title:string;content:unknown;updated?:string;cover?:{src?:string}|null}; current?:string
}) {
  const covers: Record<string,string> = {};
  for (const item of articles) {
    if ("cover" in item) covers[`/lineage-2/${item.edition}/${item.category}/${item.slug}`] = articleCoverUrl(item.cover);
  }
  if (article) covers[current] = articleCoverUrl(article.cover);
  const detail=article || (children && (/^\/lineage-2\/[^/]+\/[^/]+\/[^/]+$/.test(current)||current.startsWith("/preview/solo-2027/")));
  const classPage=current.startsWith("/lineage-2/classes/main/");
  const next=detail ? <>
    <Recommendations path={current}/>
    <div className="pageWrap article-ending">
      {classPage
        ? <section className="endRate"><b>Публикация была полезной?</b><PageFeedback mirrorId="class-score-top" pageKey={current}/></section>
        : <div id="article-end-score"/>}
      <button type="button" className="giftBar" data-open="bonus" data-choose-version="" aria-haspopup="dialog" aria-controls="modal">
        <span><strong>Бонусы RedPlay</strong><small>Main · Essence · Special Project</small></span>
        <b>Выбрать версию <ChevronRight size={18} aria-hidden/></b>
      </button>
      {current.startsWith("/lineage-2/") ? (
        <section id={article ? "discussion" : "page-discussion"} className="article-thread" data-path={current} aria-label="Комментарии" tabIndex={-1}>
          <h2>Комментарии</h2><p role="status">Загружаем обсуждение…</p>
        </section>
      ) : (
        <section className="article-thread"><h2>Комментарии</h2><p>Обсуждение откроется после публикации.</p></section>
      )}
      {afterRecommendations}
    </div>
  </> : null;
  return <>
    {/* Isolate magazine styles from the editor and standalone game tools. */}
    {/* eslint-disable-next-line @next/next/no-css-tags */}
    <link rel="stylesheet" href="/portal/magazine.css?v=12.9" />
    <div id="consent-position"/>
    {children ? <div id="rp-magazine" className="rp-standalone">
      <div dangerouslySetInnerHTML={{__html:reader ? auxiliaryShell.replace('<main hidden id="reader"></main>', "") : auxiliaryShell}}/>
      <div id="rp-content">{children}{next}</div>
      <div dangerouslySetInnerHTML={{__html:shell.slice(footerStart)}}/>
    </div> : article ? <div id="rp-magazine">
      <div dangerouslySetInnerHTML={{__html:shell.slice(0,footerStart)}}/>
      {next}
      <div dangerouslySetInnerHTML={{__html:shell.slice(footerStart)}}/>
    </div> : <div id="rp-magazine" dangerouslySetInnerHTML={{__html:current==="/"?homeShell:shell}}/>}
    <div id="rp-fallback" hidden={!!children}>
      {!children && <h1>{article?.title || "Lineage 2 — публикации RedPlay"}</h1>}
      {articles.map(a=><p key={a.slug}><a href={`/lineage-2/${a.edition}/${a.category}/${a.slug}`}>{a.title}</a></p>)}
      {article && Array.isArray(article.content) && article.content.map((s,i)=><section key={i}>
        <h2>{s.label}</h2>{Array.isArray(s.blocks) && s.blocks.map((block:{text?:string}, j:number)=>
          typeof block.text==="string" ? <p key={j}>{block.text}</p> : null)}
      </section>)}
    </div>
    {!article && (!children || current==="/lineage-2/tests") && <div id="rp-footer-feedback"><PageFeedback pageKey={current}/></div>}
    {!children && current==="/" && <HomeScores/>}
    <ReaderDock current={current}/>
    {tools && <ReaderTools>{tools}</ReaderTools>}
    <PortalBoot home={current==="/"} article={article} covers={covers}/>
  </>;
}
