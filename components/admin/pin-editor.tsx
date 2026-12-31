"use client";
import { useMemo, useRef, useState } from "react";
import { Pin, X, Search, RotateCcw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { choose, emptyPins, type Story, type Film, type Pins } from "@/lib/articles/recommendations";
import { Thumbnail } from "../related-media";
import s from "./pin-editor.module.css";

const sections=[["article_ids","Публикации по теме"],["video_ids","Видео по теме"]] as const;
type Slot={type:keyof Pins; index:number};
type Saved=Pins&{source_key:string};
type Props={sources:(Story&{status:string})[];saved:Saved[];articles:Story[];videos:Film[];initial?:string};
const normalize=(v:string)=>v.toLowerCase().replaceAll("ё","е");
function description(item:Story|Film){
  const label="label" in item?item.label:({videos:"Видео",streams:"Стрим",shorts:"Shorts"}[item.kind]||"Видео");
  return label+" · "+new Date(item.date).toLocaleDateString("ru-RU",{timeZone:"Europe/Kyiv"});
}
export default function PinEditor({initial,sources,saved,articles,videos}:Props){
  const [source,setSource]=useState(sources.find(x=>x.id===initial)||sources[0]);
  const [records,setRecords]=useState(saved);
  const [pins,update]=useState<Pins>(saved.find(x=>x.source_key===source.id)||emptyPins);
  const [slot,edit]=useState<Slot>({type:"article_ids",index:0});
  const [query,search]=useState("");
  const [busy,working]=useState(false);
  const [status,report]=useState("");
  const picker=useRef<HTMLDialogElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const previous=records.find(row=>row.source_key===source.id)||emptyPins;
  const dirty=sections.some(([k])=>[0,1,2].some(i=>(previous[k][i]??null)!==(pins[k][i]??null)));
  const preview=useMemo(()=>choose(source,articles,videos,pins),[source,articles,videos,pins]);
  const candidates=slot.type==="article_ids"?articles.filter(a=>a.id!==source.id):videos.filter(v=>v.id!==source.video);
  const text=query.trim();
  const urlId=slot.type==="video_ids"?text.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1]:undefined;
  const matching=candidates.filter(x=>urlId?x.id===urlId:
    normalize(x.title+" "+x.id+" "+description(x)+" "+("tags" in x?x.tags:x.editions).join(" ")).includes(normalize(text)));
  function change({type,index}:Slot,id:string|null){
    const other=type==="article_ids"?"video_ids":"article_ids";
    const ids=[0,1,2].map(i=>i===index?id:pins[type][i]===id?null:pins[type][i]??null);
    update({...emptyPins,[type]:ids,[other]:pins[other]});
    report("");picker.current?.close();
  }
  async function save(){
    if(!dirty||busy)return;
    working(true);report("");
    const row={source_key:source.id,article_ids:pins.article_ids,video_ids:pins.video_ids};
    try{
      const {error}=await createClient().from("article_recommendations").upsert(row,{onConflict:"source_key"}).select("source_key").single();
      if(error)throw error;
      setRecords([...records.filter(x=>x.source_key!==source.id),row]);report("Сохранено. Статус публикации не изменился.");
    }catch{report("Не удалось сохранить. Проверьте подключение и права редактора.");}
    finally{working(false);}
  }
  return <div className={s.editor}>
    <label>Материал<select disabled={busy} value={source.id} onChange={e=>{
      if(dirty&&!window.confirm("Перейти к другому материалу без сохранения?"))return;
      const next=sources.find(x=>x.id===e.target.value)!;
      setSource(next);update(records.find(x=>x.source_key===next.id)||emptyPins);report("");
      const url=new URL(location.href);url.searchParams.set("source",next.id);history.replaceState(history.state,"",url);
    }}>
      {sources.map(a=><option key={a.id} value={a.id}>{a.status==="published"?"":a.status==="draft"?"Черновик · ":"Запланировано · "}{a.title}</option>)}
    </select></label>
    {source.status==="published"&&<p><a href={source.path} target="_blank" rel="noopener noreferrer">Открыть публикацию на сайте ↗</a></p>}
    {sections.map(([type,title])=>{
      const items=type==="article_ids"?preview.articles:preview.videos;
      return <section key={type}><h2>{title}</h2>
        {type==="video_ids"&&!videos.length&&<p role="alert">Видеокаталог недоступен. Существующие закрепления сохранены.</p>}
        <div className={s.grid}>{items.map((item,index)=>{
          const id=pins[type][index];const fixed=id&&id===item?.id;
          return <div className={s.card} key={index}>
            <div className={s.row}><b>{index+1} · {fixed?"Закреплено":id?"Недоступно · Авто":"Авто"}</b>
              {id&&<button type="button" disabled={busy} onClick={()=>change({type,index},null)}><RotateCcw size={14}/> Снять</button>}
            </div>
            {item?<><Thumbnail src={item.image} videoId={"seconds" in item?item.id:undefined}/>
              <small>{description(item)}</small><strong>{item.title}</strong></>:<p>Подходящих материалов пока нет</p>}
            <button disabled={busy} type="button" onClick={()=>{
              edit({type,index});search("");picker.current?.showModal();input.current?.focus();
            }}><Pin size={15}/>{fixed?"Заменить":"Выбрать и закрепить"}</button>
          </div>;
        })}</div>
      </section>;
    })}
    <div className={s.actions}>
      <button className="admin-primary" disabled={busy||!dirty} onClick={save}>{busy?"Сохраняем…":"Сохранить рекомендации"}</button>
      <button disabled={busy} onClick={()=>{update(emptyPins);report("")}}>Всё на авто</button>
      <span role="status">{status||(dirty?"Есть несохранённые изменения":"")}</span>
    </div>
    <dialog ref={picker} className={s.picker} aria-label="Выбрать материал">
      <div className={s.row}><h2>{slot.type==="article_ids"?"Публикация":"Видео"} № {slot.index+1}</h2><button aria-label="Закрыть" onClick={()=>picker.current?.close()}><X/></button></div>
      <label><Search size={18}/><input ref={input} type="search" value={query} onChange={e=>search(e.target.value)} placeholder={slot.type==="video_ids"?"Название, версия или ссылка на YouTube":"Название, версия или ID"} aria-label="Найти материал"/></label>
      <div className={s.results} key={query+slot.type+slot.index}>
        {matching.map(item=>{
          const occupied=pins[slot.type].indexOf(item.id);
          return <button key={item.id} onClick={()=>change(slot,item.id)}>
            <Thumbnail src={item.image} videoId={"seconds" in item?item.id:undefined}/>
            <span>{item.title}<small>{description(item)}{occupied>=0?" · Закреплено в позиции "+(occupied+1):""}</small></span>
          </button>;
        })}
        {!matching.length&&<p>Ничего не найдено</p>}
      </div>
    </dialog>
  </div>;
}
