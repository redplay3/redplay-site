/* eslint-disable @next/next/no-img-element -- Optimized local OBS portraits, also packaged for offline use. */
"use client";

import { useState, useEffect } from "react";
import roster from "./runes.json";

const milestones = [105,110,115,120,124,130];
const tiers = [
  ["SSS","Мой первый выбор для спокойной автоохоты."],
  ["S","Самурай и три призывателя. У каждого свои требования к управлению и защите."],
  ["A","Танки, ДК, ножи и Творец Сияния. Выбирайте под оружие и тип боя."],
  ["B","Многое решают снаряжение и работа автоатаки."],
  ["C","Для бойцов важен спот. У баферов и хилов здесь оцениваю только игру в одиночку."],
  ["D","На старте у магов и лучников особенно заметна нехватка критов и экипировки."],
];

const fmt = (n:number)=>n.toLocaleString("ru-RU");
const sorted = [...roster].sort((a,b)=>a.name.localeCompare(b.name,"ru"));

function sum(job:typeof roster[number], from:number, to:number) {
  return job.cost.reduce(([kr,ukr],[lvl,k,u])=>lvl>from && lvl<=to ? [kr+k,ukr+u] : [kr,ukr],[0,0]);
}

export default function Budget({title,children}:{title?:string; children?:React.ReactNode}){
  const [pair,setPair]=useState(["wolf-waker","true-crow"]);
  const [from,setFrom]=useState(0);
  const [to,setTo]=useState(120);
  const [expanded,setExpanded]=useState(false);
  const [open,setOpen]=useState(false);
  useEffect(()=>{
    function reveal(){
      if(window.location.hash==="#solo-tiers")setOpen(true);
    }
    reveal();
    window.addEventListener("hashchange",reveal);
    return ()=>window.removeEventListener("hashchange",reveal);
  },[]);
  const [slot,setSlot]=useState(0);
  const picks=pair.map(slug=>roster.find(item=>item.slug===slug)!);
  const choose=(index:number,slug:string)=>{
    if(pair[1-index]===slug)setPair([pair[1],pair[0]]);
    else setPair(pair.map((id,i)=>i===index?slug:id));
  };
  const costs=picks.map(p=>sum(p,from,to));
  const delta=(i:number)=>{
    const d=costs[0][i]-costs[1][i];
    return d===0?"поровну":picks[d>0?0:1].name+" +"+fmt(Math.abs(d));
  };
  return <section className="sg-budget" id="solo-rating" aria-labelledby="solo-cost-title">
    <div className="sg-budget-head">
      <h2 id="solo-cost-title">Калькулятор камней рун</h2>
      <div>
        <p>Выберите две профессии и целевой уровень. Если уже выучили все умения по 115-й, укажите это в первом поле. Тогда увидите только доплату за следующие уровни.</p>
        <p>КР — обычные камни рун, УКР — улучшенные. Считаются все ступени за камни до выхода Nox. Пропущенные на прошлых уровнях умения прибавьте отдельно.</p>
      </div>
    </div>
    <div className="sg-calc">
      <div className="sg-filters">
        <label>Уже изучено
          <select value={from} onChange={e=>setFrom(+e.target.value)}>
            <option value={0}>С нуля</option>
            {milestones.filter(l=>l<to).map(l=><option key={l} value={l}>По {l}-й</option>)}
          </select>
        </label>
        <label>Цель
          <select value={to} onChange={e=>{const next=+e.target.value;setTo(next);if(from>=next)setFrom(0)}}>
            {milestones.map(l=><option key={l} value={l}>{l}</option>)}
          </select>
        </label>
      </div>
      <div className="sg-versus">
        {picks.map((p,i)=><div className="sg-side" key={i}>
          <select aria-label={i===0?"Первый класс":"Второй класс"} value={p.slug} onChange={e=>choose(i,e.target.value)}>
            {sorted.map(j=><option key={j.slug} value={j.slug}>{j.name}</option>)}
          </select>
          <div className="sg-price">
            <img loading="lazy" src={"/articles/main-solo-2027/"+p.slug+".webp"} alt=""/>
            <div>
              <strong>{p.name}</strong>
              <p><b>{fmt(costs[i][0])} <span>КР</span></b></p>
              <p><b>{fmt(costs[i][1])} <span>УКР</span></b></p>
            </div>
          </div>
        </div>)}
      </div>
      <p className="sg-diff" aria-live="polite"><strong>{from?("С "+(from+1)+"-го"):"С нуля"} по {to}-й включительно</strong>
        <span>КР · {delta(0)}</span><span>УКР · {delta(1)}</span>
      </p>
      <details onToggle={e=>setExpanded(e.currentTarget.open)}>
        <summary>Расход по уровням</summary>
        {expanded && <table><thead><tr><th>Ур.</th>{picks.map(j=><th key={j.slug}>{j.name}</th>)}</tr></thead>
        <tbody>{Array.from(new Set(picks.flatMap(p=>p.cost.map(c=>c[0])))).filter(l=>l>from&&l<=to).sort((a,b)=>a-b).map(l=>
          <tr key={l}><th>{l}</th>{picks.map(j=>{const [k,u]=sum(j,l-1,l);return <td key={j.slug}>{[k?k+" КР":"",u?u+" УКР":""].filter(Boolean).join(" + ")||"—"}</td>})}</tr>
        )}</tbody></table>}
      </details>
    </div>
    <details className="sg-roster" id="solo-tiers" open={open} onToggle={e=>setOpen(e.currentTarget.open)}>
      <summary>{title || "Рейтинг 40 классов для соло-старта"}</summary>
      {children}
      <div className="sg-switch" role="group" aria-label="Кого заменить в сравнении">
        {picks.map((p,i)=><button type="button" key={i} onClick={()=>setSlot(i)} aria-pressed={i===slot}>{i===0?"Первый":"Второй"} класс</button>)}
      </div>
      <p aria-live="polite">Выбирайте по портрету. Сейчас сравниваются <strong>{picks[0].name}</strong> и <strong>{picks[1].name}</strong>. Под портретом указаны КР и УКР через дробь за период {from?"с "+(from+1)+"-го":"с нуля"} по {to}-й.</p>
      {tiers.map(([rank,note])=><div key={rank} className="sg-rank">
        <div><b>{rank}</b><p>{note}</p></div>
        <div>{roster.filter(j=>j.tier===rank).map(j=>
          <button type="button" key={j.slug} aria-pressed={pair.includes(j.slug)}
            onClick={()=>{choose(slot,j.slug);setSlot(1-slot)}}>
            <img loading="lazy" src={"/articles/main-solo-2027/"+j.slug+".webp"} alt="" width="78" height="70"/>
            <span>{j.name}</span>
            <small>{sum(j,from,to).map(fmt).join(" / ")}</small>
          </button>
        )}</div>
      </div>)}
      <a href="#solo-rating">Сравнить выбранные классы ↑</a>
    </details>
  </section>;
}
