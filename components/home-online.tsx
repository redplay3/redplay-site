"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronRight } from "lucide-react";
import { editions, useServerOnline } from "./use-server-online";

const number = new Intl.NumberFormat("ru-RU");

export default function HomeOnline(){
  const {data,failed} = useServerOnline();
  const [slot,setSlot] = useState<HTMLDivElement>();
  const value = useRef<HTMLElement>(null);

  useEffect(()=>{
    const root=document.querySelector("#rp-magazine");
    const primary=root?.querySelector(".sub");
    const spot=root?.querySelector("#home .spot");
    if (!primary || !spot) return;
    const holder=document.createElement("div");
    holder.className="rp-online-slot";
    const compact=matchMedia("(max-width: 1199px)");
    function position(){
      if(compact.matches) spot?.append(holder);
      else primary?.insertBefore(holder, primary.querySelector(".social"));
    }
    position();
    const scheduled = requestAnimationFrame(()=>setSlot(holder));
    compact.addEventListener("change",position);
    return ()=>{cancelAnimationFrame(scheduled);compact.removeEventListener("change",position);holder.remove()};
  },[]);

  const rows=data && !failed ? editions.flatMap(e=>data.groups[e]) : [];
  const complete=rows.length>0 && rows.every(s=>s.online!==null);
  const total=complete ? number.format(rows.reduce((sum,s)=>sum+(s.online??0),0)) : "";
  useEffect(()=>{
    if(total && !matchMedia("(prefers-reduced-motion: reduce)").matches){
      value.current?.animate([{opacity:.55,transform:"translateY(2px)"},{opacity:1,transform:"translateY(0)"}],{duration:220,easing:"ease-out"});
    }
  },[total]);
  if(!slot)return null;
  const detail=total ? "Оценка по всем серверам · "+total+" · "+new Date(data!.updatedAt).toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"}) : "Онлайн по серверам";
  // eslint-disable-next-line @next/next/no-html-link-for-pages -- Each magazine route needs its own document.
  return createPortal(<a href="/lineage-2/online" className="rp-online-link" title={detail} data-ready={complete}>
    <span>Онлайн серверов</span>
    <strong ref={value}>{total}</strong>
    <ChevronRight size={16} aria-hidden/>
  </a>,slot);
}
