/* eslint-disable @next/next/no-html-link-for-pages -- Magazine pages mount an independent document-level reader and require full navigation. */
"use client";

import {useEffect, useRef} from "react";
import {Gift, House, LibraryBig, CirclePlay, UserRound} from "lucide-react";

// Touch-first dock. Keep each hit area fixed while the icon responds to a tap.
export default function ReaderDock({current}:{current:string}){
  const bar = useRef<HTMLElement>(null);
  useEffect(()=>{
    const el = bar.current;
    if(!el) return;
    let last = window.scrollY;
    const sync=()=>{
      const y = Math.max(0,window.scrollY);
      if(Math.abs(y-last)<12 && y>90) return;
      el.classList.toggle("away",y>last && y>90 && y+innerHeight<document.documentElement.scrollHeight-60);
      last=y;
    };
    window.addEventListener("scroll",sync,{passive:true});
    return ()=>window.removeEventListener("scroll",sync);
  },[]);
  const videos=current==="/lineage-2/videos";
  return <nav aria-label="Быстрый доступ" ref={bar} className="readerDock">
    <a href="/" aria-current={current==="/"?"page":undefined}><House/>Главная</a>
    <a href="/lineage-2/publications" aria-current={current.startsWith("/lineage-2/")&&!videos&&!current.startsWith("/lineage-2/tests")&&current!=="/lineage-2/online"?"page":undefined}><LibraryBig/>Публикации</a>
    <a href="/lineage-2/videos" aria-current={videos?"page":undefined}><CirclePlay/>Видео</a>
    <button data-open="bonus"><Gift/>Бонусы</button>
    <button data-rp="settings"><UserRound/>Профиль</button>
  </nav>;
}
