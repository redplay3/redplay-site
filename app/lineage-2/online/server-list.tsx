"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

const editions = ["Main", "Essence", "Special Project"] as const;
type Edition = typeof editions[number];
type Snapshot = {
  groups: Record<Edition, {name: string; online: number | null}[]>;
  updatedAt: string;
};
const count = new Intl.NumberFormat("ru-RU");
const time = new Intl.DateTimeFormat("ru-RU", {hour:"2-digit",minute:"2-digit"});

export default function ServerList(){
  const [edition, setEdition] = useState<Edition>("Main");
  const [data, setData] = useState<Snapshot>();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(true);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load(){
      try {
        setBusy(true);
        const res = await fetch("/api/online", {signal:controller.signal});
        if (!res.ok) throw Error();
        const snapshot = await res.json();
        if (!snapshot.live) throw Error();
        setData(snapshot);
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }
    void load();
    const interval = setInterval(() => { if (!document.hidden) void load() }, 300000);
    return () => { clearInterval(interval); controller.abort() };
  }, [attempt]);

  const rows = [...(data?.groups[edition] || [])].sort((a,b)=>(b.online ?? -1)-(a.online ?? -1));
  const max = rows[0]?.online || 1;
  const total = rows.reduce((sum,s)=>sum+(s.online ?? 0),0);
  const available = rows.filter(s=>s.online !== null).length;
  return <>
    <div className="rp-versions" role="group" aria-label="Версия игры">
      {editions.map(version=><button key={version} aria-pressed={version===edition}
        onClick={()=>setEdition(version)}>{version}</button>)}
    </div>
    <section aria-label={edition} className="rp-servers">
      <div className="rp-sum">
        <div aria-live="polite"><span>{available && available < rows.length ? "Онлайн по доступным серверам" : "Онлайн · "+edition}</span>
          <strong>{available ? count.format(total) : "—"}</strong></div>
        <button onClick={()=>retry(n=>n+1)} disabled={busy} aria-label="Обновить онлайн" title="Обновить онлайн"><RefreshCw size={18}/></button>
      </div>
      {failed && <p role="status">{data ? "Не удалось обновить данные. Показан последний замер." : "Источник временно недоступен. Попробуйте обновить позже."}</p>}
      {busy && !data && <p role="status">Загружаем данные серверов…</p>}
      {rows.map(s=><div className="rp-server" key={s.name}>
        <span>{s.name}</span>
        <div aria-hidden="true"><i style={{width:((s.online ?? 0)/max*100)+"%"}}/></div>
        <b>{s.online===null ? "Нет данных" : count.format(s.online)}</b>
      </div>)}
    </section>
    <div className="rp-source">
      <span>Оценка по данным <a href="https://l2on.net/" target="_blank" rel="noopener noreferrer">L2on ↗</a></span>
      {data && <span>Обновлено в {time.format(new Date(data.updatedAt))}</span>}
    </div>
  </>;
}
