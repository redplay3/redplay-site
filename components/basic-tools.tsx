"use client";

import { useState } from "react";
import type { ArticleBlock } from "@/lib/articles/types";

const fmt = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
const show = (n: number) => n > 0 && n < 0.01 ? "< 0,01" : fmt.format(n);

export function BasicOdds() {
  const [count, setCount] = useState("100");
  const [target, setTarget] = useState(10);
  const [chance, setChance] = useState("70");
  const n = Number(count);
  const pct = Number(chance.replace(",", "."));
  const valid = /^\d+$/.test(count) && n >= 1 && n <= 10000 && /^\d+([.,]\d{1,2})?$/.test(chance) && pct <= 100;
  const p = pct / 100;
  const win = p ** (target - 4);
  const scrolls = Array.from({ length: target - 4 }, (_, i) => n * p ** i).reduce((a,b) => a+b, 0);
  return <div style={{background:"#151628",color:"#fff",borderRadius:18,padding:"clamp(16px,4vw,32px)",margin:"24px 0",lineHeight:1.5}}>
    <strong style={{fontSize:21}}>Сколько оружия дойдёт до +{target}?</strong>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,150px),1fr))",gap:16,margin:"18px 0"}}>
      {[{name:"Оружие +4, шт.",value:count,change:setCount},{name:"Шанс на шаг, %",value:chance,change:setChance}].map(f=>
        <label key={f.name}>{f.name}<input style={{background:"#fff",color:"#151628",fontSize:18,padding:10,width:"100%",borderRadius:8,display:"block",marginTop:6}} inputMode="decimal" maxLength={6} value={f.value} onChange={e=>f.change(e.target.value)}/></label>)}
      <label>Цель<select style={{background:"#fff",color:"#151628",fontSize:18,padding:10,width:"100%",borderRadius:8,display:"block",marginTop:6}} value={target} onChange={e=>setTarget(Number(e.target.value))}>{Array.from({length:11},(_,i)=><option key={i} value={i+5}>+{i+5}</option>)}</select></label>
    </div>
    <div aria-live="polite">{valid ? <>
      <strong style={{fontSize:26,color:"#ffcd84"}}>В среднем {show(n*win)} из {fmt.format(n)}</strong>
      <div>Шанс для одного предмета — {show(100*win)}%</div>
      <div>Расход свитков в среднем — {show(scrolls)}</div>
    </> : "Укажите от 1 до 10 000 предметов и шанс от 0 до 100% с точностью до сотых."}</div>
    <button type="button" style={{marginTop:16,color:"#ffcd84",textDecoration:"underline",cursor:"pointer"}} onClick={()=>{setCount("100");setChance("70");setTarget(10)}}>Вернуть пример для Кореи</button>
  </div>;
}

export function ClassChart({block}:{block:Extract<ArticleBlock,{type:"table"}>}) {
  return <figure style={{background:"#16172b",color:"#fff",borderRadius:18,padding:22,margin:"22px 0"}}>
    <figcaption style={{color:"#fff",fontWeight:700}}>Корея · персонажи 80+ · 16 ноября 2026</figcaption>
    {block.rows.map(([name,count,share],i)=><div key={name} style={{marginTop:15}}>
      <div style={{display:"flex",gap:6,flexWrap:"wrap",justifyContent:"space-between"}}><strong>{name}</strong><span>{count} · {share}</span></div>
      <div style={{background:"#30314a",height:9,borderRadius:5,marginTop:5}}><div style={{background:i<2?"#ffc275":"#a69cff",height:"100%",borderRadius:5,width:share.replace(",",".")}}/></div>
    </div>)}
  </figure>;
}
