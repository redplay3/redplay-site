"use client";

import { useEffect, useState } from "react";
import { Eye, ThumbsDown, ThumbsUp } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import styles from "./page-feedback.module.css";

type Props = { countView?: boolean; pageKey: string; initialViews?: number; label?: string };
type Stats = { views: number; likes: number; dislikes: number; mine: -1 | 0 | 1 };
const count = new Intl.NumberFormat("ru-RU", { notation: "compact", maximumFractionDigits: 1 });
const full = new Intl.NumberFormat("ru-RU");
const day = 86400000;
let temporaryId: string | undefined;

export async function request(pageKey: string, choice: number | null, countView = true) {
  const client = createPublicClient();
  if (!client) throw Error("Unavailable");
  const key = "redplay:view:" + pageKey;
  let last = 0;
  let id = temporaryId ??= crypto.randomUUID();
  try {
    id = localStorage.getItem("redplay:voter") || id;
    localStorage.setItem("redplay:voter", id);
    last = Number(localStorage.getItem(key)) || 0;
  } catch { /* Private browsing can block storage. */ }
  const register = countView && ["redplay.stream","www.redplay.stream"].includes(location.hostname) && choice === null && Date.now() - last >= day;
  const { data, error } = await client.rpc("page_feedback", {
    p_page_key: pageKey, p_voter: id, p_choice: choice, p_view: register,
  });
  if (error || !data) throw Error("Unavailable");
  if (register) {
    try { localStorage.setItem(key, String(Date.now())); } catch { /* Server also deduplicates. */ }
  }
  return data as Stats;
}

export function PageFeedback(props: Props) {
  return <Panel key={props.pageKey} {...props}/>;
}

function Panel({ pageKey, initialViews, label, countView = true }: Props) {
  const [stats, setStats] = useState<Stats>();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    let active = true;
    request(pageKey, null, countView).then(result => {
      if (active) setStats(result);
    }).catch(() => { if (active) setFailed(true); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [pageKey, countView]);

  async function send(choice: number | null) {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try { setStats(await request(pageKey, choice, countView)); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  }

  const views = stats?.views ?? initialViews;
  return <span className={styles.wrap} role="group" aria-label={label || "Оценка страницы"} aria-busy={busy}>
    {label && <span className={styles.label}>{label}</span>}
    <span className={styles.bar}>
      <span className={styles.views} title={views === undefined ? "Просмотры" : "Просмотры: " + full.format(views)}>
        <Eye size={17} aria-hidden/><span className="sr-only">Просмотры </span>{views === undefined ? "—" : count.format(views)}
      </span>
      {([1, -1] as const).map(value => {
        const Icon = value === 1 ? ThumbsUp : ThumbsDown;
        const title = value === 1 ? "Нравится" : "Не нравится";
        const total = value === 1 ? stats?.likes : stats?.dislikes;
        const selected = stats?.mine === value;
        return <button key={value} type="button" aria-pressed={selected}
          aria-label={title + (total === undefined ? "" : ", " + full.format(total))}
          title={selected ? "Снять оценку" : title} disabled={!stats || busy}
          onClick={() => send(selected ? 0 : value)}>
          <Icon size={16} aria-hidden fill={selected ? "currentColor" : "none"}/>
          {total === undefined ? "—" : count.format(total)}
        </button>;
      })}
    </span>
    {failed && <button type="button" className={styles.retry} onClick={() => send(null)}>
      Нет связи · Обновить
    </button>}
  </span>;
}
