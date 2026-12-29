/* eslint-disable @next/next/no-img-element -- Existing optimized WebP art, also used in the offline copy. */
import type { ArticleBlock, ArticleSection } from "../../lib/articles/types";
import { ArrowLeft, ArrowRight, ChevronRight, Clock3 } from "lucide-react";
import { Reading, GuideTable } from "./reader";
import Picker from "./picker";
import Budget from "./budget";
import { classes, type Job } from "./classes";

export type SoloArticle = {
  title:string; description:string; content:ArticleSection[];
  cover:{src:string;alt:string}; date:string; minutes:number;
};
type RenderBlock = (block: ArticleBlock) => React.ReactNode;
const profiles:Job[]=["warg","spectral","samurai","knight","knife"];
const forecastIds:Record<string,Job>={
  "changes-2":"titan","changes-4":"warlord","changes-6":"maestro","changes-8":"nox",
};
const knownSections=new Set(["start","first-stone","costs","tiers","farm-test","changes","faq","method",...profiles.map(job=>"solo-"+job)]);

function groups(blocks: ArticleBlock[]){
  const intro:ArticleBlock[]=[];
  const items:{id:string;title:string;blocks:ArticleBlock[]}[]=[];
  for(const b of blocks){
    if(b.type==="heading")items.push({id:b.id,title:b.text,blocks:[]});
    else (items.at(-1)?.blocks??intro).push(b);
  }
  return {intro,items};
}
const folder="/articles/main-solo-2027/";
const art=(job:Job)=>job==="nox"?"/articles/nox/cover.webp":folder+classes[job].slug+".webp";

function Blocks({blocks, renderBlock}:{blocks:ArticleBlock[]; renderBlock?:RenderBlock}) {
  return blocks.map(b=>{
    const standard=()=>renderBlock?<div className="article-body" key={b.id}>{renderBlock(b)}</div>:null;
    if (b.richText?.blocks.length || (b.type==="table" && b.cells?.length)) return standard();
    switch(b.type){
      case "paragraph":return <p key={b.id}>{b.text}</p>;
      case "heading":return <h3 key={b.id}>{b.text}</h3>;
      case "list":return <ol key={b.id}>{b.items.map(item=><li key={item}>{item}</li>)}</ol>;
      case "image":return <figure key={b.id}><img width="720" height="400" src={b.src} alt={b.alt} loading="lazy"/><figcaption>{b.caption}</figcaption></figure>;
      case "note":return <div className="memo" key={b.id}><strong>{b.title}</strong><p>{b.text}</p></div>;
      case "cards":return <div className="sg-cards" key={b.id}>{b.items.map(item=><div className="inlineNote" key={item.title}><strong>{item.title}</strong><p>{item.text}</p></div>)}</div>;
      case "table":return <GuideTable key={b.id} label={b.columns.join(", ")}>
        <table><thead><tr>{b.columns.map(col=><th scope="col" key={col}>{col}</th>)}</tr></thead>
          <tbody>{b.rows.map(([name,...values],i)=><tr key={i}><td><strong>{name}</strong></td>{values.map((v,k)=><td key={k} data-heading={b.columns[k+1]}>{v}</td>)}</tr>)}</tbody>
        </table></GuideTable>;
      case "cta-cards":return <div key={b.id}>{b.items.filter(item=>item.url.startsWith("https://redplay.stream/")).map(item=><a key={item.url} href={item.url}><b>{item.title}</b><ArrowRight/></a>)}</div>;
      default: return standard();
    }
  });
}

export default function SoloGuide({article, renderBlock, children}:{
  article:SoloArticle; renderBlock?:RenderBlock; children?:React.ReactNode;
}){
  const sections=new Map(article.content.map(s=>[s.id,s]));
  const start=sections.get("start");
  const first=sections.get("first-stone");
  const costs=sections.get("costs");
  const test=sections.get("farm-test");
  const changes=sections.get("changes");
  const questions=sections.get("faq");
  const method=sections.get("method");
  const tiers=sections.get("tiers");
  const forecast=groups(changes?.blocks??[]);
  const faq=groups(questions?.blocks??[]);
  const destinations=[...profiles.filter(job=>sections.has("solo-"+job)),
    ...forecast.items.map(item=>forecastIds[item.id]).filter(Boolean)];
  const blocks=(list:ArticleBlock[])=><Blocks blocks={list} renderBlock={renderBlock}/>;
  const chapters=[
    ...(start?[{id:start.id,label:start.label}]:[]),
    {id:"pick-solo",label:"Подбор класса"},
    ...(first?[{id:first.id,label:"Первый УКР на 110-м"}]:[]),
    {id:"solo-rating",label:"Калькулятор камней рун"},
    {id:"solo-tiers",label:"Рейтинг 40 профессий"},
    ...(costs?[{id:costs.id,label:costs.label}]:[]),
    ...profiles.filter(job=>sections.has("solo-"+job)).map(job=>({id:"solo-"+job,label:classes[job].name})),
    ...[test,changes,questions,method].flatMap((section,i)=>section?[{id:section.id,
      label:["Как сравнить фарм","Прогноз Nox","Частые вопросы","Как считали камни"][i]}]:[]),
  ];
  const related=<div className="related">
    <h2>Дальше по теме</h2>
    {method && blocks(method.blocks.filter(b=>b.type==="cta-cards"))}
    <a href="https://redplay.stream/lineage-2/publications">Все публикации <ArrowRight/></a>
  </div>;
  return <main id="reader" className="sg-main"><div className="pageWrap">
    <div className="crumbs">
      <a href="https://redplay.stream/lineage-2/publications"><ArrowLeft/>Публикации</a>
      <ChevronRight/><a href="https://redplay.stream/lineage-2/main">Main</a>
      <ChevronRight/><a href="https://redplay.stream/lineage-2/main/guides">Гайды</a>
    </div>
    <div className="feature">
      <picture className="coverArt full sg-banner">
        {article.cover.src===folder+"cover.webp" && <source srcSet={folder+"cover-mobile.webp"}/>}
        <img src={article.cover.src} width="1526" height="505" alt={article.cover.alt} fetchPriority="high"/>
      </picture>
      <div className="paperTitle sg-title">
        <h1>{article.title.replace("Lineage 2 Main","Lineage\u00a02\u00a0Main")}</h1>
        <p>{article.description}</p>
        <div className="byline"><strong>RedPlay</strong><span>Main</span><time>{article.date}</time>
          <span><Clock3/>{article.minutes} мин</span>
        </div>
      </div>
    </div>
    <Reading chapters={chapters} feedback={children} related={related}>
      {start && <section id={start.id}><h2>{start.label==="Быстрый выбор"?"Варг, ФС или Самурай?":start.label}</h2>
        {blocks(start.blocks.filter(b=>b.id!=="start-2"||b.type!=="table"))}
      </section>}
      <Picker destinations={destinations}/>
      {first && <section id={first.id} className="sg-trio"><h2>{first.label}</h2>{blocks(first.blocks)}</section>}
      <Budget title={tiers?.label}>{tiers && blocks(tiers.blocks.filter(b=>b.id!=="tiers-2"||b.type!=="table"))}</Budget>
      {costs && <section className="sg-costs" id={costs.id}><h2>{costs.label}</h2>
        <div>{blocks(costs.blocks)}</div>
      </section>}
      {profiles.map(job=>{
        const s=sections.get("solo-"+job);
        return s && <section id={s.id} key={s.id} className="sg-profile">
          <h2>{s.label}</h2>
          <img className="sg-portrait" loading="lazy" src={art(job)} alt={classes[job].name}/>
          {blocks(s.blocks)}
        </section>;
      })}
      {test && <section id={test.id} className="sg-end"><h2>{test.label}</h2><div>{blocks(test.blocks)}</div></section>}
      {changes && <section id={changes.id} className="sg-updates">
        <h2>{changes.label}</h2>{blocks(forecast.intro)}
        <div>{forecast.items.map(group=>{
          const job=forecastIds[group.id];
          return <div className="sg-change" id={job?"solo-"+job:group.id} key={group.id}>
            {job && <img src={art(job)} alt={classes[job].name} loading="lazy"/>}
            <div><h3>{group.title}</h3>{blocks(group.blocks)}</div>
          </div>;
        })}</div>
      </section>}
      {questions && <section id={questions.id} className="sg-faq"><h2>{questions.label}</h2>{blocks(faq.intro)}
        {faq.items.map(group=><details key={group.id}><summary>{group.title}</summary>{blocks(group.blocks)}</details>)}
      </section>}
      {article.content.filter(s=>!knownSections.has(s.id)).map(s=>
        <section className="sg-extra" key={s.id} id={s.id}><h2>{s.label}</h2>{blocks(s.blocks)}</section>)}
      {method && <section id={method.id}><h2>{method.label}</h2>
        {blocks(method.blocks.filter(b=>b.type!=="cta-cards"))}
      </section>}
    </Reading>
  </div></main>;
}
