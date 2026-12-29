/* eslint-disable @next/next/no-img-element -- Local WebP portraits also used in the offline reading copy. */
"use client";

import { useState } from "react";
import { classes, scenarios, type Job } from "./classes";
const art = (job: Job) => job === "nox" ? "/articles/nox/cover.webp" : "/articles/main-solo-2027/" + (job==="warg"?"wolf-waker-mini":classes[job].slug) + ".webp";

export default function Picker({destinations}:{destinations:Job[]}) {
  const [after, setAfter] = useState(false);
  const [focus, setFocus] = useState(0);
  const [id, why] = after ? scenarios[focus].next : scenarios[focus].now;
  const title = classes[id].name;
  return <section id="pick-solo" className="sg-picker" aria-labelledby="pick-solo-title">
    <div className="sg-choices">
      <h2 id="pick-solo-title">Подбор класса под ваш спот</h2>
      <div role="group" aria-label="Период">
        {["Сейчас", "Прогноз Nox"].map((label,i) =>
          <button type="button" key={label} aria-pressed={after === !!i} onClick={()=>setAfter(!!i)}>{label}</button>)}
      </div>
      <label>Что для вас важнее?
        <select value={focus} onChange={e=>setFocus(Number(e.target.value))}>
          {scenarios.map(({label},i)=><option key={label} value={i}>{label}</option>)}
        </select>
      </label>
    </div>
    <div className="sg-result" aria-live="polite" aria-atomic="true">
      <img loading="lazy" key={id} className={id==="nox"?"sg-nox":""} src={art(id)} alt="" />
      <div key={focus + "-" + after}>
        {/* Word reveal adapted from the React Bits BlurText effect with CSS and reduced motion. */}
        <h3>{title.split(" ").map((part,i,words)=><span key={part} style={{animationDelay:i*65+"ms"}}>{part}{i<words.length-1?" ":""}</span>)}</h3>
        <p>{why}</p>
        {destinations.includes(id) && <a href={"#solo-"+id}>Читать разбор ↓</a>}
      </div>
    </div>
  </section>;
}
