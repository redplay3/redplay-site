"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUp, ChevronDown, List, Expand, X, Calculator, Swords, ListOrdered } from "lucide-react";

type Chapter = {id:string; label:string};

export function Reading({ chapters, feedback, children, related, tools }: {
  chapters:Chapter[]; tools?:ReactNode; feedback?:ReactNode; children:ReactNode; related:ReactNode
}) {
  const [large,setLarge] = useState(false);
  const [current,setCurrent] = useState(chapters[0]?.id);
  const [percent,setPercent] = useState(0);
  const mini = useRef<HTMLDetailsElement>(null);
  const story = useRef<HTMLElement>(null);
  const contents = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    try { setLarge(localStorage.getItem("redplay:portal:large")==="true"); } catch {}
    const sections=chapters.map(c=>document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    const update=()=>{
      const bottom=story.current!.getBoundingClientRect().bottom+scrollY;
      setPercent(Math.min(100,Math.round(100*Math.max(0,scrollY)/Math.max(1,bottom-innerHeight))));
      let active=sections[0];
      for(const s of sections) if(s.getBoundingClientRect().top<=Math.min(170,innerHeight*.25)) active=s;
      setCurrent(active?.id);
    };
    update();
    const observer=new ResizeObserver(update);
    observer.observe(story.current!);
    window.addEventListener("scroll",update,{passive:true});
    window.addEventListener("resize",update);
    return ()=>{observer.disconnect();window.removeEventListener("scroll",update);window.removeEventListener("resize",update)};
  },[chapters]);
  useEffect(()=>{
    const list=contents.current, item=list?.querySelector<HTMLElement>(".readingNow");
    if(!list || !item)return;
    const top=item.getBoundingClientRect().top-list.getBoundingClientRect().top;
    if(top<0)list.scrollTop+=top;
    else if(top+item.offsetHeight>list.clientHeight)list.scrollTop+=top+item.offsetHeight-list.clientHeight;
  },[current]);
  function closeMenu(){if(mini.current)mini.current.open=false}
  function top(){closeMenu();window.scrollTo({top:0})}
  function resize(){
    setLarge(!large);
    try {localStorage.setItem("redplay:portal:large",String(!large))} catch {}
  }
  const links=chapters.map(({id,label})=><a key={id} href={"#"+id}
    className={current===id?"readingNow":undefined} aria-current={current===id?"location":undefined}
    onClick={closeMenu}>{label}</a>);
  return <div className="reading">
    <div className="copy">
      <div className="actions">
        {feedback}
        {tools ?? <><a href="#pick-solo"><Swords/>Подбор класса</a>
        <a href="#solo-rating"><Calculator/>Калькулятор</a>
        <a href="#solo-tiers"><ListOrdered/>Рейтинг</a></>}
        <button type="button" data-font="" aria-label="Размер текста" aria-pressed={large} onClick={resize}>Аа</button>
      </div>
      <details id="mini" ref={mini}>
        <summary><List/>Содержание<ChevronDown/></summary>
        <button id="return" type="button" onClick={top}><ArrowUp/>К началу статьи</button>
        {links}
      </details>
      <article id="storyText" className={large?"big":undefined} ref={story}>{children}</article>
      {related}
    </div>
    <aside className="rail" aria-label="Содержание">
      <div className="toc">
        <div><b>Содержание</b><small id="percent">{percent}%</small></div>
        <div className="contents" ref={contents}>{links}</div>
        <button type="button" onClick={top}><ArrowUp/>К началу</button>
      </div>
    </aside>
  </div>;
}

export function GuideTable({label, children}:{label:string; children:ReactNode}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const table=<div className="tableBox sg-table" tabIndex={0} role="region" aria-label={label}>{children}</div>;
  return <div className="tableUnit">
    <button type="button" className="expandTable" onClick={()=>dialog.current?.showModal()}><Expand/>Развернуть таблицу</button>
    {table}
    <dialog className="sg-dialog" aria-label="Таблица на весь экран" ref={dialog}>
      <button type="button" onClick={()=>dialog.current?.close()}><X/>Закрыть</button>
      {table}
    </dialog>
  </div>;
}
