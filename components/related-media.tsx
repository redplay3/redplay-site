/* eslint-disable @next/next/no-img-element -- The portal accepts CMS and channel thumbnails. */
"use client";
import { useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import styles from "./recommendations.module.css";
import {defaultArticleCover} from "@/lib/articles/cover";

export function Thumbnail({src,videoId}:{src:string;videoId?:string}){
  const [attempt,set]=useState(0);
  const fallback=videoId?"https://i.ytimg.com/vi/"+videoId+"/hqdefault.jpg":defaultArticleCover;
  return <img alt="" loading="lazy" decoding="async" src={!attempt?src:attempt===1?fallback:defaultArticleCover}
    onError={()=>{if(attempt<2)set(attempt+1)}}/>;
}
export function FilmLink({videoId,title,children}:{videoId:string;title:string;children:ReactNode}){
  const modal=useRef<HTMLDialogElement>(null);
  const [open,set]=useState(false);
  const url="https://www.youtube.com/watch?v="+videoId;
  return <>
    <a href={url} className={styles.link} aria-label={"Смотреть видео «"+title+"»"} onClick={event=>{
      if(event.ctrlKey||event.shiftKey||event.altKey||event.metaKey||!modal.current?.showModal)return;
      event.preventDefault();modal.current.showModal();set(true);
    }}>{children}</a>
    <dialog ref={modal} className={styles.player} aria-label={title} onClose={()=>set(false)}
      onClick={e=>{if(e.target===e.currentTarget)modal.current?.close()}}>
      {open&&<div>
        <div><a href={url} target="_blank" rel="noopener noreferrer">Открыть на YouTube ↗</a>
          <button type="button" aria-label="Закрыть видео" onClick={()=>modal.current?.close()}><X/></button></div>
        <iframe title={title} src={"https://www.youtube-nocookie.com/embed/"+videoId+"?autoplay=1&rel=0"}
          allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
      </div>}
    </dialog>
  </>;
}
