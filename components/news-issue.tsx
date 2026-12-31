/* eslint-disable @next/next/no-img-element -- CMS covers include same-origin game screenshots and approved static URLs. */
import type {ReactNode} from "react";
import {ArrowLeft, ArrowUpRight, ChevronRight, Clock3} from "lucide-react";
import {ArticleBlockRenderer} from "./article-block-renderer";
import Portal from "./portal";
import {Reading, GuideTable} from "./solo-2027/reader";
import ShareIssue from "./share-issue";
import {articleReadingMinutes} from "@/lib/articles/reading-time";
import {allowedIssueLink, type NewsSeries} from "@/lib/articles/news-issue";
import type {ArticleBlock, ArticleSection} from "@/lib/articles/types";
import "./news-issue.css";

type Issue = {
  title:string; description:string; cover:{alt?:string}|null;
  published_at:string|null; updated_at:string;
};

function Block({block:b}:{block:ArticleBlock}) {
  if (b.type==="cta-cards") {
    const links=b.items;
    return links.length ? <div className="kr-links">{links.map(item=>
      <a className="inlink" key={item.url} href={item.url} rel="noopener noreferrer" target="_blank">
        {item.title}<ArrowUpRight size={17}/>
      </a>)}</div> : null;
  }
  if (!b.richText?.blocks.length) switch(b.type) {
    case "paragraph": return <p>{b.text}</p>;
    case "heading": return <h3 id={b.anchor}>{b.text}</h3>;
    case "list": {
      const List=b.ordered?"ol":"ul";
      return <List>{b.items.map((item,i)=><li key={i}>{item}</li>)}</List>;
    }
    case "note": case "warning": return <div className={"memo "+b.type}><strong>{b.title}</strong><p>{b.text}</p></div>;
    case "disclosure": return <details><summary>{b.title}</summary><ul>{b.items.map((item,i)=><li key={i}>{item}</li>)}</ul></details>;
    case "image": return <figure><img loading="lazy" src={b.src} alt={b.alt}/>{b.caption && <figcaption>{b.caption}</figcaption>}</figure>;
    case "table":
      if(b.cells?.length)break;
      return <GuideTable label={b.columns.join(", ")}>
        <table><thead><tr>{b.columns.map((name,j)=><th scope="col" key={j}>{name}</th>)}</tr></thead>
          <tbody>{b.rows.map((row,i)=><tr key={i}>{row.map((text,j)=><td key={j}>{text}</td>)}</tr>)}</tbody>
        </table>
      </GuideTable>;
  }
  return <div className="article-body"><ArticleBlockRenderer blocks={[b]}/></div>;
}

export default function NewsIssue({series, article, sections, path, cover, children}:{
  series:NewsSeries;article:Issue;sections:ArticleSection[];path:string;cover:string;children:ReactNode;
}){
  const date=new Date(article.published_at||article.updated_at);
  const content=sections.map(s=>({...s,blocks:s.blocks.flatMap((b):ArticleBlock[]=>{
    if(b.type==="paragraph" && b.text.trim()===article.description.trim())return [];
    if(b.type!=="cta-cards")return [b];
    const items=b.items.filter(item=>allowedIssueLink(item.url,series));
    return items.length?[{...b,items}]:[];
  })})).filter(s=>s.blocks.length);
  const chapters=content.map(({id,label})=>({id,label}));
  return <Portal current={path} reader>
    <main id="reader" className="news-issue">
      <div className="pageWrap">
        <div className="crumbs">
          <a href="https://redplay.stream/lineage-2/publications"><ArrowLeft/>Публикации</a><ChevronRight/>{series==="4game" ? "Новости 4game" : "Новости Кореи"}
        </div>
        <div className="feature">
          <div className="coverArt full"><img src={cover} alt={article.cover?.alt || article.title} fetchPriority="high"/></div>
          <div className="paperTitle">
            <h1>{article.title}</h1><p>{article.description}</p>
            <div className="byline"><strong>RedPlay</strong><span>{series}</span>
              <time dateTime={date.toISOString()}>{date.toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric",timeZone:"Europe/Kyiv"})}</time>
              <span><Clock3/>{articleReadingMinutes(content)} мин</span>
            </div>
          </div>
        </div>
        <Reading chapters={chapters} feedback={children} tools={<ShareIssue/>} related={null}>
          {content.map(s=><section id={s.id} key={s.id}>
            <h2>{s.label}</h2>
            {s.blocks.map(block=><Block block={block} key={block.id}/>)}
          </section>)}
        </Reading>
      </div>
    </main>
  </Portal>;
}
