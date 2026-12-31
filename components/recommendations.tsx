import { ArrowUpRight, Eye, Play } from "lucide-react";
import { connection } from "next/server";
import { catalog, readPins } from "@/lib/articles/recommendation-data";
import { choose, standalone, type Story } from "@/lib/articles/recommendations";
import { soloArticleId } from "@/lib/articles/solo-2027";
import { PageFeedback } from "./page-feedback";
import { FilmLink, Thumbnail } from "./related-media";
import styles from "./recommendations.module.css";

const date=new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"short",year:"numeric",timeZone:"Europe/Kyiv"});
const total=new Intl.NumberFormat("ru-RU");
function length(seconds:number){
  const pad=(v:number)=>String(v).padStart(2,"0");
  return (seconds>=3600?Math.floor(seconds/3600)+":":"")+Math.floor(seconds/60%60).toString().padStart(seconds>=3600?2:1,"0")+":"+pad(seconds%60);
}
function Header({video=false}:{video?:boolean}){
  return <div className={styles.head}>
    <h2>{video?"Видео по теме":"Публикации по теме"}</h2>
    <a href={video?"/lineage-2/videos":"/lineage-2/publications"}>
      Все<span>{video?"видео":"публикации"}</span><ArrowUpRight size={16}/>
    </a>
  </div>;
}
const preview:Story={...standalone[0],id:soloArticleId,path:"/preview/solo-2027/view",
  title:"Выбор класса для соло-фарма в Lineage 2 Main",tags:["Фарм","прокачка","классы","самурай","варг","камни рун"],category:"guides"};

export default async function Recommendations({path}:{path:string}){
  await connection();
  const data=await catalog().catch(()=>null);
  if(!data)return null;
  const source=path.startsWith("/preview/solo-2027/")?preview:
    data.articles.find(a=>a.path===path)||standalone.find(a=>a.path===path);
  if(!source)return null;
  const pins=await readPins(source.id);
  const selected=choose(source,data.articles,data.videos,pins);
  const stories=selected.articles.filter(a=>a!==null);
  const videos=selected.videos.filter(a=>a!==null);
  if(!stories.length&&!videos.length)return null;
  return <div className={styles.related} data-recommendations="">
    {stories.length>0&&<section aria-label="Публикации по теме">
      <Header/>
      <div className={styles.grid}>
        {stories.map(a=><article key={a.id} className={styles.card}>
          <a href={a.path} className={styles.link}>
            <div className={styles.art}><Thumbnail src={a.image}/></div>
            <div className={styles.meta}><b>{a.label}</b><time dateTime={a.date}>{date.format(new Date(a.date))}</time></div>
            <h3>{a.title}</h3>
          </a>
          <div data-feed-score=""><PageFeedback compact pageKey={a.path} countView={false} initialViews={a.views}/></div>
        </article>)}
      </div>
    </section>}
    {videos.length>0&&<section aria-label="Видео по теме">
      <Header video/>
      <div className={styles.grid}>
        {videos.map(v=><article key={v.id} className={styles.card}>
          <FilmLink videoId={v.id} title={v.title}>
            <div className={styles.art}>
              <Thumbnail src={v.image} videoId={v.id}/>
              <span className={styles.play}><Play fill="currentColor" size={19}/></span>
              {v.seconds>0&&<span className={styles.duration}>{length(v.seconds)}</span>}
            </div>
            <div className={styles.meta}><span><Eye size={15}/>{total.format(v.views)}</span><time dateTime={v.date}>{date.format(new Date(v.date))}</time></div>
            <h3>{v.title.split(" | ")[0]}</h3>
          </FilmLink>
        </article>)}
      </div>
    </section>}
  </div>;
}
